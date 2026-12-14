CREATE TABLE public.jasa_instalasi (
  id_jasa TEXT PRIMARY KEY,
  id_kategori TEXT NOT NULL REFERENCES public.kategori(id_kategori),
  nama_jasa TEXT NOT NULL UNIQUE,
  deskripsi TEXT NOT NULL,
  cakupan TEXT NOT NULL,
  gambar_url TEXT,
  status TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Nonaktif'))
);

CREATE TABLE public.penjualan_jasa (
  id_penjualan TEXT NOT NULL REFERENCES public.penjualan(id_penjualan) ON DELETE CASCADE,
  id_jasa TEXT NOT NULL REFERENCES public.jasa_instalasi(id_jasa),
  status TEXT NOT NULL DEFAULT 'Dipesan' CHECK (status IN ('Dipesan', 'Dijadwalkan', 'Selesai', 'Dibatalkan')),
  PRIMARY KEY (id_penjualan, id_jasa)
);

CREATE INDEX idx_jasa_instalasi_kategori ON public.jasa_instalasi(id_kategori);
CREATE INDEX idx_jasa_instalasi_status ON public.jasa_instalasi(status);
CREATE INDEX idx_penjualan_jasa_jasa ON public.penjualan_jasa(id_jasa, id_penjualan);

GRANT SELECT ON public.jasa_instalasi TO anon, authenticated;
GRANT ALL ON public.jasa_instalasi TO service_role;
GRANT SELECT, INSERT ON public.penjualan_jasa TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.penjualan_jasa TO authenticated;
GRANT ALL ON public.penjualan_jasa TO service_role;

ALTER TABLE public.jasa_instalasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penjualan_jasa ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin kelola jasa instalasi"
ON public.jasa_instalasi
FOR ALL
TO authenticated
USING (public.has_role((select auth.uid()), 'admin'))
WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Jasa instalasi aktif dibaca publik"
ON public.jasa_instalasi
FOR SELECT
TO anon
USING (status = 'Aktif');

CREATE POLICY "Admin kelola instalasi pesanan"
ON public.penjualan_jasa
FOR ALL
TO authenticated
USING (public.has_role((select auth.uid()), 'admin'))
WITH CHECK (public.has_role((select auth.uid()), 'admin'));

CREATE POLICY "Checkout membaca jasa pesanan sendiri"
ON public.penjualan_jasa
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1 FROM public.penjualan pj
    WHERE pj.id_penjualan = penjualan_jasa.id_penjualan
      AND pj.kanal = 'Online'
      AND pj.checkout_token IS NOT NULL
      AND pj.checkout_token = (select public.checkout_header('x-checkout-token'))
  )
);

CREATE POLICY "Checkout memilih jasa pesanan"
ON public.penjualan_jasa
FOR INSERT
TO anon
WITH CHECK (
  status = 'Dipesan'
  AND EXISTS (
    SELECT 1 FROM public.jasa_instalasi ji
    WHERE ji.id_jasa = penjualan_jasa.id_jasa
      AND ji.status = 'Aktif'
  )
  AND EXISTS (
    SELECT 1 FROM public.penjualan pj
    WHERE pj.id_penjualan = penjualan_jasa.id_penjualan
      AND pj.kanal = 'Online'
      AND pj.checkout_token IS NOT NULL
      AND pj.checkout_token = (select public.checkout_header('x-checkout-token'))
  )
);

INSERT INTO public.jasa_instalasi
  (id_jasa, id_kategori, nama_jasa, deskripsi, cakupan, gambar_url, status)
VALUES
  ('JSI001', 'KTG04', 'Instalasi AC', 'Konsultasi posisi unit indoor dan outdoor, jalur pipa, serta kebutuhan pemasangan AC.', 'Pemasangan unit & pemeriksaan fungsi', '/images/kategori/ktg04.jpg', 'Aktif'),
  ('JSI002', 'KTG01', 'Instalasi TV', 'Konsultasi penempatan televisi, pemasangan bracket, dan pengaturan awal perangkat.', 'Penempatan TV & pengaturan awal', '/images/kategori/ktg01.jpg', 'Aktif'),
  ('JSI003', 'KTG03', 'Instalasi Mesin Cuci', 'Konsultasi penempatan mesin, sambungan air, dan saluran pembuangan sesuai kondisi rumah.', 'Sambungan air & uji fungsi', '/images/kategori/ktg03.jpg', 'Aktif');