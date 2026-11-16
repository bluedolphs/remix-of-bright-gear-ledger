-- =====================================================================
-- BAGIAN 2: KEAMANAN APLIKASI (khusus prototype online)
-- =====================================================================
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Pengguna melihat perannya sendiri" ON public.user_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Pengguna pertama yang mendaftar saat belum ada admin otomatis menjadi admin
CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'user');
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created_role
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();

-- Katalog publik: dibaca semua orang, diubah hanya admin
GRANT SELECT ON public.kategori, public.merek, public.produk, public.cabang, public.stok TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.kategori, public.merek, public.produk, public.cabang, public.stok,
  public.supplier, public.pelanggan, public.karyawan,
  public.penjualan, public.detail_penjualan, public.pembelian, public.detail_pembelian
TO authenticated;
GRANT ALL ON
  public.kategori, public.merek, public.produk, public.cabang, public.stok,
  public.supplier, public.pelanggan, public.karyawan,
  public.penjualan, public.detail_penjualan, public.pembelian, public.detail_pembelian
TO service_role;
GRANT USAGE ON SEQUENCE public.seq_produk, public.seq_pelanggan, public.seq_penjualan,
  public.seq_detail_penjualan, public.seq_pembelian, public.seq_detail_pembelian TO authenticated, service_role;

ALTER TABLE public.kategori ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.merek ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cabang ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stok ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.supplier ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pelanggan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.karyawan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penjualan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detail_penjualan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pembelian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.detail_pembelian ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Katalog dibaca publik" ON public.kategori FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Katalog dibaca publik" ON public.merek FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Katalog dibaca publik" ON public.produk FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Katalog dibaca publik" ON public.cabang FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Katalog dibaca publik" ON public.stok FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Admin kelola kategori" ON public.kategori FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola merek" ON public.merek FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola produk" ON public.produk FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola cabang" ON public.cabang FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola stok" ON public.stok FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola supplier" ON public.supplier FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola pelanggan" ON public.pelanggan FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola karyawan" ON public.karyawan FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola penjualan" ON public.penjualan FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola detail penjualan" ON public.detail_penjualan FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola pembelian" ON public.pembelian FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin kelola detail pembelian" ON public.detail_pembelian FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- View mengikuti hak akses pembacanya
ALTER VIEW public.v_katalog_produk SET (security_invoker = on);
ALTER VIEW public.v_stok_per_cabang SET (security_invoker = on);
ALTER VIEW public.v_penjualan_per_cabang SET (security_invoker = on);
ALTER VIEW public.v_produk_terlaris SET (security_invoker = on);
ALTER VIEW public.v_penjualan_per_bulan SET (security_invoker = on);
ALTER VIEW public.v_pelanggan_teratas SET (security_invoker = on);
ALTER VIEW public.v_stok_menipis SET (security_invoker = on);
ALTER VIEW public.v_pembelian_per_supplier SET (security_invoker = on);
ALTER VIEW public.v_kinerja_karyawan SET (security_invoker = on);
GRANT SELECT ON public.v_katalog_produk, public.v_stok_per_cabang TO anon;
GRANT SELECT ON public.v_katalog_produk, public.v_stok_per_cabang, public.v_penjualan_per_cabang,
  public.v_produk_terlaris, public.v_penjualan_per_bulan, public.v_pelanggan_teratas,
  public.v_stok_menipis, public.v_pembelian_per_supplier, public.v_kinerja_karyawan TO authenticated, service_role;

-- Pesanan online hanya lewat server aplikasi
REVOKE EXECUTE ON FUNCTION public.buat_penjualan_online(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.buat_penjualan_online(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT, JSONB) TO service_role;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM PUBLIC, anon, authenticated;

-- Pembelian ke supplier (restock) oleh admin
CREATE OR REPLACE FUNCTION public.buat_pembelian(
  p_id_supplier TEXT, p_id_cabang TEXT, p_id_karyawan TEXT, p_items JSONB)
RETURNS TEXT LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE v_pembelian TEXT; v_item JSONB;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Hanya admin'; END IF;
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN RAISE EXCEPTION 'Item pembelian kosong'; END IF;
  INSERT INTO public.pembelian (id_supplier, id_cabang, id_karyawan, status)
  VALUES (p_id_supplier, p_id_cabang, NULLIF(p_id_karyawan, ''), 'Diterima')
  RETURNING id_pembelian INTO v_pembelian;
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO public.detail_pembelian (id_pembelian, id_produk, jumlah, harga_satuan)
    SELECT v_pembelian, p.id_produk, (v_item->>'jumlah')::INT, p.harga_beli
      FROM public.produk p WHERE p.id_produk = v_item->>'id_produk';
  END LOOP;
  RETURN v_pembelian;
END $$;
REVOKE EXECUTE ON FUNCTION public.buat_pembelian(TEXT, TEXT, TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.buat_pembelian(TEXT, TEXT, TEXT, JSONB) TO authenticated, service_role;
