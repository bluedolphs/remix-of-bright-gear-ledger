import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const pesananSchema = z.object({
  nama: z.string().trim().min(2).max(100),
  no_hp: z.string().trim().regex(/^0\d{8,13}$/, "Nomor HP harus diawali 0 dan 9-14 digit"),
  email: z.string().trim().email().max(150),
  alamat: z.string().trim().min(5).max(250),
  kota: z.string().trim().min(2).max(60),
  id_cabang: z.string().regex(/^CBG\d{2}$/),
  metode: z.enum(["Transfer Bank", "QRIS", "Kartu Kredit", "Debit"]),
  items: z
    .array(z.object({ id_produk: z.string().regex(/^PRD\d{3,}$/), jumlah: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});

export type PesananInput = z.infer<typeof pesananSchema>;

/** Pesanan online: dijalankan di server, memanggil fungsi buat_penjualan_online di database. */
export const buatPesananOnline = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => pesananSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: id, error } = await supabaseAdmin.rpc("buat_penjualan_online", {
      p_nama: data.nama,
      p_no_hp: data.no_hp,
      p_email: data.email,
      p_alamat: data.alamat,
      p_kota: data.kota,
      p_id_cabang: data.id_cabang,
      p_metode: data.metode,
      p_items: data.items,
    });
    if (error) {
      return { ok: false as const, pesan: error.message };
    }
    return { ok: true as const, id_penjualan: id as string };
  });

/** Ringkasan pesanan untuk halaman konfirmasi (tanpa data pribadi lengkap). */
export const ambilPesanan = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().regex(/^PJL\d{4,}$/) }).parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: pj, error } = await supabaseAdmin
      .from("penjualan")
      .select(
        "id_penjualan, tanggal, kanal, metode_pembayaran, status, total, id_pelanggan, id_cabang, cabang(nama_cabang, kota), pelanggan(nama_pelanggan), detail_penjualan(id_detail_penjualan, id_produk, jumlah, harga_satuan, subtotal, produk(nama_produk))",
      )
      .eq("id_penjualan", data.id)
      .eq("kanal", "Online")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!pj) return null;
    const namaDepan = (pj.pelanggan?.nama_pelanggan ?? "").split(" ")[0];
    return {
      id_penjualan: pj.id_penjualan,
      tanggal: pj.tanggal,
      metode_pembayaran: pj.metode_pembayaran,
      status: pj.status,
      total: Number(pj.total),
      id_pelanggan: pj.id_pelanggan,
      nama_depan: namaDepan,
      id_cabang: pj.id_cabang,
      nama_cabang: pj.cabang?.nama_cabang ?? "",
      items: (pj.detail_penjualan ?? []).map((d) => ({
        id_detail_penjualan: d.id_detail_penjualan,
        id_produk: d.id_produk,
        nama_produk: d.produk?.nama_produk ?? "",
        jumlah: d.jumlah,
        harga_satuan: Number(d.harga_satuan),
        subtotal: Number(d.subtotal),
      })),
    };
  });
