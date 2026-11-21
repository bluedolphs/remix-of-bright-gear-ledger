-- Ganti aturan baca publik "USING (true)" dengan aturan yang benar-benar membatasi.
DROP POLICY IF EXISTS "Katalog dibaca publik" ON public.kategori;
DROP POLICY IF EXISTS "Katalog dibaca publik" ON public.merek;
DROP POLICY IF EXISTS "Katalog dibaca publik" ON public.produk;
DROP POLICY IF EXISTS "Katalog dibaca publik" ON public.cabang;
DROP POLICY IF EXISTS "Katalog dibaca publik" ON public.stok;

-- Pengunjung (anon) tidak boleh melihat harga_beli (harga modal dari supplier).
REVOKE SELECT ON public.produk FROM anon;
GRANT SELECT (id_produk, id_kategori, id_merek, nama_produk, model, harga_jual, garansi_bulan, deskripsi, gambar_url, status)
  ON public.produk TO anon;

-- Toko online hanya menampilkan produk berstatus Aktif.
CREATE POLICY "Produk aktif dibaca publik" ON public.produk
  FOR SELECT TO anon USING (status = 'Aktif');

CREATE POLICY "Stok produk aktif dibaca publik" ON public.stok
  FOR SELECT TO anon USING (
    EXISTS (SELECT 1 FROM public.produk p WHERE p.id_produk = stok.id_produk AND p.status = 'Aktif')
  );

CREATE POLICY "Kategori berproduk aktif dibaca publik" ON public.kategori
  FOR SELECT TO anon USING (
    EXISTS (SELECT 1 FROM public.produk p WHERE p.id_kategori = kategori.id_kategori AND p.status = 'Aktif')
  );

CREATE POLICY "Merek berproduk aktif dibaca publik" ON public.merek
  FOR SELECT TO anon USING (
    EXISTS (SELECT 1 FROM public.produk p WHERE p.id_merek = merek.id_merek AND p.status = 'Aktif')
  );

CREATE POLICY "Cabang yang menjual produk aktif dibaca publik" ON public.cabang
  FOR SELECT TO anon USING (
    EXISTS (SELECT 1 FROM public.stok s JOIN public.produk p ON p.id_produk = s.id_produk
            WHERE s.id_cabang = cabang.id_cabang AND p.status = 'Aktif')
  );