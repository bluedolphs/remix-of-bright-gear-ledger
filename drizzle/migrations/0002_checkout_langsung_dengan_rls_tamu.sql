ALTER TABLE public.pelanggan
  ADD COLUMN checkout_token TEXT;

ALTER TABLE public.penjualan
  ADD COLUMN checkout_token TEXT;

COMMENT ON COLUMN public.pelanggan.checkout_token IS 'Token acak untuk menghubungkan pelanggan baru dengan checkout tamu; tidak pernah dibuka sebagai kolom publik.';
COMMENT ON COLUMN public.penjualan.checkout_token IS 'Token acak untuk membaca pesanan online milik browser yang melakukan checkout.';

CREATE INDEX pelanggan_checkout_token_idx
  ON public.pelanggan (checkout_token)
  WHERE checkout_token IS NOT NULL;

CREATE INDEX penjualan_checkout_token_idx
  ON public.penjualan (checkout_token)
  WHERE checkout_token IS NOT NULL;

CREATE OR REPLACE FUNCTION public.checkout_header(p_name TEXT)
RETURNS TEXT
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT nullif(
    coalesce(nullif(current_setting('request.headers', true), ''), '{}')::json ->> lower(p_name),
    ''
  );
$$;

REVOKE ALL ON FUNCTION public.checkout_header(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.checkout_header(TEXT) TO anon, authenticated, service_role;

GRANT INSERT ON public.pelanggan TO anon;
GRANT SELECT (id_pelanggan, no_hp) ON public.pelanggan TO anon;
GRANT SELECT, INSERT ON public.penjualan TO anon;
GRANT SELECT, INSERT ON public.detail_penjualan TO anon;
GRANT USAGE ON SEQUENCE public.seq_pelanggan TO anon;
GRANT USAGE ON SEQUENCE public.seq_penjualan TO anon;
GRANT USAGE ON SEQUENCE public.seq_detail_penjualan TO anon;

CREATE POLICY "Checkout membaca ID pelanggan"
ON public.pelanggan
FOR SELECT
TO anon
USING (
  no_hp = (select public.checkout_header('x-checkout-phone'))
  OR (
    checkout_token IS NOT NULL
    AND checkout_token = (select public.checkout_header('x-checkout-token'))
  )
);

CREATE POLICY "Checkout membuat pelanggan"
ON public.pelanggan
FOR INSERT
TO anon
WITH CHECK (
  checkout_token IS NOT NULL
  AND length(checkout_token) >= 32
  AND checkout_token = (select public.checkout_header('x-checkout-token'))
);

CREATE POLICY "Checkout membaca pesanan sendiri"
ON public.penjualan
FOR SELECT
TO anon
USING (
  kanal = 'Online'
  AND checkout_token IS NOT NULL
  AND checkout_token = (select public.checkout_header('x-checkout-token'))
);

CREATE POLICY "Checkout membuat pesanan online"
ON public.penjualan
FOR INSERT
TO anon
WITH CHECK (
  kanal = 'Online'
  AND status = 'Diproses'
  AND id_karyawan IS NULL
  AND total = 0
  AND checkout_token IS NOT NULL
  AND length(checkout_token) >= 32
  AND checkout_token = (select public.checkout_header('x-checkout-token'))
  AND EXISTS (
    SELECT 1
    FROM public.pelanggan pl
    WHERE pl.id_pelanggan = penjualan.id_pelanggan
      AND (
        pl.checkout_token = (select public.checkout_header('x-checkout-token'))
        OR pl.no_hp = (select public.checkout_header('x-checkout-phone'))
      )
  )
);

CREATE POLICY "Checkout membaca detail pesanan sendiri"
ON public.detail_penjualan
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.penjualan pj
    WHERE pj.id_penjualan = detail_penjualan.id_penjualan
      AND pj.kanal = 'Online'
      AND pj.checkout_token = (select public.checkout_header('x-checkout-token'))
  )
);

CREATE POLICY "Checkout membuat detail pesanan"
ON public.detail_penjualan
FOR INSERT
TO anon
WITH CHECK (
  jumlah BETWEEN 1 AND 20
  AND harga_satuan = (
    SELECT p.harga_jual
    FROM public.produk p
    WHERE p.id_produk = detail_penjualan.id_produk
      AND p.status = 'Aktif'
  )
  AND EXISTS (
    SELECT 1
    FROM public.penjualan pj
    WHERE pj.id_penjualan = detail_penjualan.id_penjualan
      AND pj.kanal = 'Online'
      AND pj.checkout_token = (select public.checkout_header('x-checkout-token'))
  )
);

CREATE OR REPLACE FUNCTION public.fn_detail_penjualan_masuk()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_cabang TEXT;
BEGIN
  SELECT id_cabang INTO v_cabang FROM public.penjualan WHERE id_penjualan = NEW.id_penjualan;
  UPDATE public.stok SET jumlah = jumlah - NEW.jumlah
   WHERE id_cabang = v_cabang AND id_produk = NEW.id_produk;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Produk % tidak tersedia di cabang %', NEW.id_produk, v_cabang;
  END IF;
  UPDATE public.penjualan SET total = total + NEW.subtotal WHERE id_penjualan = NEW.id_penjualan;
  RETURN NEW;
END;
$$;