import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

const pesananSchema = z.object({
  nama: z.string().trim().min(2).max(100),
  no_hp: z.string().trim().regex(/^0\d{8,13}$/, "Nomor HP harus diawali 0 dan 9-14 digit"),
  email: z.string().trim().email().max(150),
  alamat: z.string().trim().min(5).max(250),
  kota: z.string().trim().min(2).max(60),
  id_cabang: z.string().regex(/^CBG\d{2}$/),
  metode: z.enum(["Transfer Bank", "QRIS", "Kartu Kredit", "Debit"]),
  jasa: z.array(z.string().regex(/^JSI\d{3}$/)).max(3).default([]),
  items: z
    .array(z.object({ id_produk: z.string().regex(/^PRD\d{3,}$/), jumlah: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});

export type PesananInput = z.infer<typeof pesananSchema>;

type AksesPesanan = {
  token: string;
  nama_depan: string;
  no_hp: string;
};

const storageKey = (idPenjualan: string) => `nusa-pesanan:${idPenjualan}`;

/** Client anon khusus checkout. Token di header dicocokkan oleh kebijakan RLS. */
function clientCheckout(token: string, noHp?: string) {
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Koneksi database belum dikonfigurasi.");

  const headers: Record<string, string> = { "x-checkout-token": token };
  if (noHp) headers["x-checkout-phone"] = noHp;

  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers,
      fetch: (input, init) => {
        const requestHeaders = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, name) => requestHeaders.set(name, value));
        }
        // Kunci publishable sb_* adalah apikey, bukan JWT untuk Authorization.
        if (key.startsWith("sb_") && requestHeaders.get("Authorization") === `Bearer ${key}`) {
          requestHeaders.delete("Authorization");
        }
        requestHeaders.set("apikey", key);
        return fetch(input, { ...init, headers: requestHeaders });
      },
    },
  });
}

function simpanAkses(idPenjualan: string, akses: AksesPesanan) {
  window.sessionStorage.setItem(storageKey(idPenjualan), JSON.stringify(akses));
}

function bacaAkses(idPenjualan: string): AksesPesanan | null {
  try {
    const raw = window.sessionStorage.getItem(storageKey(idPenjualan));
    return raw ? (JSON.parse(raw) as AksesPesanan) : null;
  } catch {
    return null;
  }
}

/** Insert pelanggan, penjualan, dan detail_penjualan langsung dari browser. */
export async function buatPesananOnline(input: unknown) {
  const data = pesananSchema.parse(input);
  const token = crypto.randomUUID();
  const supabase = clientCheckout(token, data.no_hp);

  const ids = [...new Set(data.items.map((item) => item.id_produk))];
  const { data: produk, error: errorProduk } = await supabase
    .from("produk")
    .select("id_produk, harga_jual")
    .in("id_produk", ids);
  if (errorProduk) throw new Error(errorProduk.message);
  const harga = new Map((produk ?? []).map((p) => [p.id_produk, Number(p.harga_jual)]));
  if (ids.some((id) => !harga.has(id))) throw new Error("Ada produk yang sudah tidak aktif.");

  const idsJasa = [...new Set(data.jasa)];
  if (idsJasa.length > 0) {
    const { data: jasaAktif, error: errorJasa } = await supabase
      .from("jasa_instalasi")
      .select("id_jasa")
      .in("id_jasa", idsJasa)
      .eq("status", "Aktif");
    if (errorJasa) throw new Error(errorJasa.message);
    if ((jasaAktif ?? []).length !== idsJasa.length) throw new Error("Ada jasa instalasi yang sudah tidak aktif.");
  }

  const { data: pelangganLama, error: errorCari } = await supabase
    .from("pelanggan")
    .select("id_pelanggan")
    .eq("no_hp", data.no_hp)
    .maybeSingle();
  if (errorCari) throw new Error(errorCari.message);

  let idPelanggan = pelangganLama?.id_pelanggan;
  if (!idPelanggan) {
    const { data: pelangganBaru, error } = await supabase
      .from("pelanggan")
      .insert({
        nama_pelanggan: data.nama,
        no_hp: data.no_hp,
        email: data.email,
        alamat: data.alamat,
        kota: data.kota,
        checkout_token: token,
      })
      .select("id_pelanggan")
      .single();
    if (error) throw new Error(error.message);
    idPelanggan = pelangganBaru.id_pelanggan;
  }

  const { data: penjualan, error: errorPenjualan } = await supabase
    .from("penjualan")
    .insert({
      id_pelanggan: idPelanggan,
      id_cabang: data.id_cabang,
      kanal: "Online",
      metode_pembayaran: data.metode,
      status: "Diproses",
      checkout_token: token,
    })
    .select("id_penjualan")
    .single();
  if (errorPenjualan) throw new Error(errorPenjualan.message);

  const { error: errorDetail } = await supabase.from("detail_penjualan").insert(
    data.items.map((item) => ({
      id_penjualan: penjualan.id_penjualan,
      id_produk: item.id_produk,
      jumlah: item.jumlah,
      harga_satuan: harga.get(item.id_produk) ?? 0,
    })),
  );
  if (errorDetail) throw new Error(errorDetail.message);

  if (idsJasa.length > 0) {
    const { error: errorJasaPesanan } = await supabase.from("penjualan_jasa").insert(
      idsJasa.map((idJasa) => ({ id_penjualan: penjualan.id_penjualan, id_jasa: idJasa, status: "Dipesan" })),
    );
    if (errorJasaPesanan) throw new Error(errorJasaPesanan.message);
  }

  simpanAkses(penjualan.id_penjualan, {
    token,
    nama_depan: data.nama.split(" ")[0] ?? data.nama,
    no_hp: data.no_hp,
  });
  return { id_penjualan: penjualan.id_penjualan };
}

/** Select konfirmasi hanya untuk pesanan dengan token checkout di browser ini. */
export async function ambilPesanan(idPenjualan: string) {
  if (!/^PJL\d{4,}$/.test(idPenjualan)) return null;
  const akses = bacaAkses(idPenjualan);
  if (!akses) return null;
  const supabase = clientCheckout(akses.token, akses.no_hp);

  const { data: pj, error } = await supabase
    .from("penjualan")
    .select(
      "id_penjualan, tanggal, kanal, metode_pembayaran, status, total, id_pelanggan, id_cabang, cabang(nama_cabang, kota), detail_penjualan(id_detail_penjualan, id_produk, jumlah, harga_satuan, subtotal, produk(nama_produk)), penjualan_jasa(id_jasa, status, jasa_instalasi(nama_jasa))",
    )
    .eq("id_penjualan", idPenjualan)
    .eq("kanal", "Online")
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!pj) return null;

  return {
    id_penjualan: pj.id_penjualan,
    tanggal: pj.tanggal,
    metode_pembayaran: pj.metode_pembayaran,
    status: pj.status,
    total: Number(pj.total),
    id_pelanggan: pj.id_pelanggan,
    nama_depan: akses.nama_depan,
    id_cabang: pj.id_cabang,
    nama_cabang: pj.cabang?.nama_cabang ?? "",
    jasa: (pj.penjualan_jasa ?? []).map((j) => ({
      id_jasa: j.id_jasa,
      nama_jasa: j.jasa_instalasi?.nama_jasa ?? "",
      status: j.status,
    })),
    items: (pj.detail_penjualan ?? []).map((d) => ({
      id_detail_penjualan: d.id_detail_penjualan,
      id_produk: d.id_produk,
      nama_produk: d.produk?.nama_produk ?? "",
      jumlah: d.jumlah,
      harga_satuan: Number(d.harga_satuan),
      subtotal: Number(d.subtotal),
    })),
  };
}
