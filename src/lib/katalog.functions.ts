import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

/**
 * Data katalog toko online dibaca di server sebagai pengunjung (anon), jadi hanya data
 * yang diizinkan aturan publik yang keluar: produk Aktif, tanpa harga_beli.
 */
function klienPublik() {
  const url = process.env["SUPABASE_URL"]!;
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

const KOLOM_PRODUK =
  "id_produk, id_kategori, id_merek, nama_produk, model, harga_jual, garansi_bulan, deskripsi, gambar_url, status";

export const ambilKatalog = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await klienPublik().from("v_katalog_produk").select("*").eq("status", "Aktif").order("id_produk");
  if (error) throw new Error("Katalog gagal dimuat");
  return data;
});

export const ambilKategori = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await klienPublik().from("kategori").select("id_kategori, nama_kategori, deskripsi").order("id_kategori");
  if (error) throw new Error("Kategori gagal dimuat");
  return data;
});

export const ambilMerek = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await klienPublik().from("merek").select("id_merek, nama_merek, negara_asal").order("id_merek");
  if (error) throw new Error("Merek gagal dimuat");
  return data;
});

export const ambilCabang = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await klienPublik()
    .from("cabang")
    .select("id_cabang, nama_cabang, alamat, kota, telepon, jam_operasional")
    .order("id_cabang");
  if (error) throw new Error("Cabang gagal dimuat");
  return data;
});

export const ambilJasaInstalasi = createServerFn({ method: "GET" }).handler(async () => {
  const { data, error } = await klienPublik()
    .from("jasa_instalasi")
    .select("id_jasa, id_kategori, nama_jasa, deskripsi, cakupan, gambar_url, status")
    .eq("status", "Aktif")
    .order("id_jasa");
  if (error) throw new Error("Jasa instalasi gagal dimuat");
  return data;
});

export const ambilProdukDetail = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().regex(/^PRD\d{3,}$/) }).parse(input))
  .handler(async ({ data: { id } }) => {
    const db = klienPublik();
    const [{ data: produk, error }, { data: stok, error: e2 }] = await Promise.all([
      db
        .from("produk")
        .select(`${KOLOM_PRODUK}, kategori(id_kategori, nama_kategori), merek(id_merek, nama_merek, negara_asal)`)
        .eq("id_produk", id)
        .maybeSingle(),
      db.from("v_stok_per_cabang").select("*").eq("id_produk", id),
    ]);
    if (error || e2) throw new Error("Produk gagal dimuat");
    return { produk, stok: stok ?? [] };
  });
