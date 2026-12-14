-- =====================================================================
-- NUSA ELEKTRONIKA - DATABASE TOKO ELEKTRONIK (BAGIAN 1: STRUKTUR, DATA, QUERY)
-- PostgreSQL 15+. Bagian ini sama persis dengan file SQL tugas.
-- =====================================================================

-- ---------- SEQUENCE UNTUK ID OTOMATIS ----------
CREATE SEQUENCE public.seq_produk START 31;
CREATE SEQUENCE public.seq_pelanggan START 16;
CREATE SEQUENCE public.seq_penjualan START 21;
CREATE SEQUENCE public.seq_detail_penjualan START 29;
CREATE SEQUENCE public.seq_pembelian START 10;
CREATE SEQUENCE public.seq_detail_pembelian START 19;

-- ---------- TABEL MASTER ----------
CREATE TABLE public.kategori (
  id_kategori   TEXT PRIMARY KEY,
  nama_kategori TEXT NOT NULL UNIQUE,
  deskripsi     TEXT
);

CREATE TABLE public.merek (
  id_merek    TEXT PRIMARY KEY,
  nama_merek  TEXT NOT NULL UNIQUE,
  negara_asal TEXT
);

CREATE TABLE public.supplier (
  id_supplier   TEXT PRIMARY KEY,
  nama_supplier TEXT NOT NULL,
  alamat        TEXT,
  kota          TEXT,
  telepon       TEXT,
  email         TEXT
);

CREATE TABLE public.cabang (
  id_cabang       TEXT PRIMARY KEY,
  nama_cabang     TEXT NOT NULL,
  alamat          TEXT NOT NULL,
  kota            TEXT NOT NULL,
  telepon         TEXT,
  jam_operasional TEXT
);

CREATE TABLE public.produk (
  id_produk     TEXT PRIMARY KEY DEFAULT ('PRD' || lpad(nextval('public.seq_produk')::text, 3, '0')),
  id_kategori   TEXT NOT NULL REFERENCES public.kategori(id_kategori),
  id_merek      TEXT NOT NULL REFERENCES public.merek(id_merek),
  nama_produk   TEXT NOT NULL,
  model         TEXT,
  harga_beli    NUMERIC(14,2) NOT NULL CHECK (harga_beli >= 0),
  harga_jual    NUMERIC(14,2) NOT NULL CHECK (harga_jual >= 0),
  garansi_bulan INT NOT NULL DEFAULT 12,
  deskripsi     TEXT,
  gambar_url    TEXT,
  status        TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Nonaktif'))
);

CREATE TABLE public.jasa_instalasi (
  id_jasa     TEXT PRIMARY KEY,
  id_kategori TEXT NOT NULL REFERENCES public.kategori(id_kategori),
  nama_jasa   TEXT NOT NULL UNIQUE,
  deskripsi   TEXT NOT NULL,
  cakupan     TEXT NOT NULL,
  gambar_url  TEXT,
  status      TEXT NOT NULL DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Nonaktif'))
);

CREATE TABLE public.stok (
  id_cabang TEXT NOT NULL REFERENCES public.cabang(id_cabang),
  id_produk TEXT NOT NULL REFERENCES public.produk(id_produk),
  jumlah    INT NOT NULL DEFAULT 0 CHECK (jumlah >= 0),
  PRIMARY KEY (id_cabang, id_produk)
);

CREATE TABLE public.pelanggan (
  id_pelanggan   TEXT PRIMARY KEY DEFAULT ('PLG' || lpad(nextval('public.seq_pelanggan')::text, 3, '0')),
  nama_pelanggan TEXT NOT NULL,
  no_hp          TEXT NOT NULL UNIQUE,
  email          TEXT,
  alamat         TEXT,
  kota           TEXT,
  tanggal_daftar DATE NOT NULL DEFAULT CURRENT_DATE,
  checkout_token TEXT
);

CREATE TABLE public.karyawan (
  id_karyawan   TEXT PRIMARY KEY,
  id_cabang     TEXT NOT NULL REFERENCES public.cabang(id_cabang),
  nama_karyawan TEXT NOT NULL,
  jabatan       TEXT NOT NULL,
  no_hp         TEXT,
  email         TEXT,
  tanggal_masuk DATE NOT NULL,
  gaji          NUMERIC(14,2) NOT NULL CHECK (gaji >= 0)
);

-- ---------- TABEL TRANSAKSI ----------
CREATE TABLE public.penjualan (
  id_penjualan      TEXT PRIMARY KEY DEFAULT ('PJL' || lpad(nextval('public.seq_penjualan')::text, 4, '0')),
  tanggal           TIMESTAMPTZ NOT NULL DEFAULT now(),
  id_pelanggan      TEXT NOT NULL REFERENCES public.pelanggan(id_pelanggan),
  id_karyawan       TEXT REFERENCES public.karyawan(id_karyawan),
  id_cabang         TEXT NOT NULL REFERENCES public.cabang(id_cabang),
  kanal             TEXT NOT NULL DEFAULT 'Toko' CHECK (kanal IN ('Toko', 'Online')),
  metode_pembayaran TEXT NOT NULL CHECK (metode_pembayaran IN ('Tunai', 'Debit', 'Kartu Kredit', 'Transfer Bank', 'QRIS')),
  status            TEXT NOT NULL DEFAULT 'Selesai' CHECK (status IN ('Diproses', 'Selesai', 'Dibatalkan')),
  total             NUMERIC(14,2) NOT NULL DEFAULT 0,
  checkout_token    TEXT
);

CREATE TABLE public.detail_penjualan (
  id_detail_penjualan TEXT PRIMARY KEY DEFAULT ('DPJ' || lpad(nextval('public.seq_detail_penjualan')::text, 4, '0')),
  id_penjualan        TEXT NOT NULL REFERENCES public.penjualan(id_penjualan) ON DELETE CASCADE,
  id_produk           TEXT NOT NULL REFERENCES public.produk(id_produk),
  jumlah              INT NOT NULL CHECK (jumlah > 0),
  harga_satuan        NUMERIC(14,2) NOT NULL CHECK (harga_satuan >= 0),
  subtotal            NUMERIC(14,2) GENERATED ALWAYS AS (jumlah * harga_satuan) STORED
);

CREATE TABLE public.penjualan_jasa (
  id_penjualan TEXT NOT NULL REFERENCES public.penjualan(id_penjualan) ON DELETE CASCADE,
  id_jasa      TEXT NOT NULL REFERENCES public.jasa_instalasi(id_jasa),
  status       TEXT NOT NULL DEFAULT 'Dipesan' CHECK (status IN ('Dipesan', 'Dijadwalkan', 'Selesai', 'Dibatalkan')),
  PRIMARY KEY (id_penjualan, id_jasa)
);

CREATE TABLE public.pembelian (
  id_pembelian TEXT PRIMARY KEY DEFAULT ('PBL' || lpad(nextval('public.seq_pembelian')::text, 4, '0')),
  tanggal      TIMESTAMPTZ NOT NULL DEFAULT now(),
  id_supplier  TEXT NOT NULL REFERENCES public.supplier(id_supplier),
  id_cabang    TEXT NOT NULL REFERENCES public.cabang(id_cabang),
  id_karyawan  TEXT REFERENCES public.karyawan(id_karyawan),
  status       TEXT NOT NULL DEFAULT 'Diterima' CHECK (status IN ('Dipesan', 'Diterima')),
  total        NUMERIC(14,2) NOT NULL DEFAULT 0
);

CREATE TABLE public.detail_pembelian (
  id_detail_pembelian TEXT PRIMARY KEY DEFAULT ('DPB' || lpad(nextval('public.seq_detail_pembelian')::text, 4, '0')),
  id_pembelian        TEXT NOT NULL REFERENCES public.pembelian(id_pembelian) ON DELETE CASCADE,
  id_produk           TEXT NOT NULL REFERENCES public.produk(id_produk),
  jumlah              INT NOT NULL CHECK (jumlah > 0),
  harga_satuan        NUMERIC(14,2) NOT NULL CHECK (harga_satuan >= 0),
  subtotal            NUMERIC(14,2) GENERATED ALWAYS AS (jumlah * harga_satuan) STORED
);

CREATE INDEX idx_produk_kategori ON public.produk(id_kategori);
CREATE INDEX idx_produk_merek ON public.produk(id_merek);
CREATE INDEX idx_penjualan_cabang ON public.penjualan(id_cabang);
CREATE INDEX idx_penjualan_pelanggan ON public.penjualan(id_pelanggan);
CREATE INDEX idx_detail_penjualan_penjualan ON public.detail_penjualan(id_penjualan);
CREATE INDEX idx_jasa_instalasi_kategori ON public.jasa_instalasi(id_kategori);
CREATE INDEX idx_jasa_instalasi_status ON public.jasa_instalasi(status);
CREATE INDEX idx_penjualan_jasa_jasa ON public.penjualan_jasa(id_jasa, id_penjualan);
CREATE INDEX idx_detail_pembelian_pembelian ON public.detail_pembelian(id_pembelian);
CREATE INDEX pelanggan_checkout_token_idx ON public.pelanggan(checkout_token) WHERE checkout_token IS NOT NULL;
CREATE INDEX penjualan_checkout_token_idx ON public.penjualan(checkout_token) WHERE checkout_token IS NOT NULL;

-- =====================================================================
-- DATA AWAL
-- =====================================================================
INSERT INTO public.kategori (id_kategori, nama_kategori, deskripsi) VALUES
('KTG01', 'Televisi', 'Smart TV, LED TV, dan Android/Google TV'),
('KTG02', 'Kulkas', 'Lemari es 1 pintu, 2 pintu, dan side by side'),
('KTG03', 'Mesin Cuci', 'Mesin cuci front load, top load, dan 2 tabung'),
('KTG04', 'AC', 'Air conditioner split standar dan inverter'),
('KTG05', 'Smartphone', 'Ponsel pintar Android dan iOS'),
('KTG06', 'Laptop', 'Laptop kerja, pelajar, dan gaming'),
('KTG07', 'Audio', 'Headphone, speaker aktif, dan party speaker'),
('KTG08', 'Peralatan Dapur', 'Rice cooker, microwave, dan air fryer');

INSERT INTO public.merek (id_merek, nama_merek, negara_asal) VALUES
('MRK01', 'Samsung', 'Korea Selatan'),
('MRK02', 'LG', 'Korea Selatan'),
('MRK03', 'Sharp', 'Jepang'),
('MRK04', 'Panasonic', 'Jepang'),
('MRK05', 'Sony', 'Jepang'),
('MRK06', 'Polytron', 'Indonesia'),
('MRK07', 'Daikin', 'Jepang'),
('MRK08', 'Apple', 'Amerika Serikat'),
('MRK09', 'Asus', 'Taiwan'),
('MRK10', 'Philips', 'Belanda');

INSERT INTO public.supplier (id_supplier, nama_supplier, alamat, kota, telepon, email) VALUES
('SUP01', 'PT Samsung Electronics Indonesia', 'Jl. Jababeka Raya Blok F 29-33, Cikarang', 'Bekasi', '021-89837471', 'b2b.id@samsung.com'),
('SUP02', 'PT LG Electronics Indonesia', 'Gedung Gandaria 8, Jl. Sultan Iskandar Muda', 'Jakarta Selatan', '021-29854888', 'sales.id@lge.com'),
('SUP03', 'PT Sharp Electronics Indonesia', 'Jl. Swadaya IV, Pulogadung', 'Jakarta Timur', '021-4610101', 'dealer@sharp-indonesia.com'),
('SUP04', 'PT Panasonic Gobel Indonesia', 'Jl. Dewi Sartika, Cawang', 'Jakarta Timur', '021-8015000', 'dealer@id.panasonic.com'),
('SUP05', 'PT Hartono Istana Teknologi (Polytron)', 'Jl. Kudus-Pati Km 4', 'Kudus', '0291-438000', 'dealer@polytron.co.id'),
('SUP06', 'PT Daikin Airconditioning Indonesia', 'Jl. Pulogadung Kav. II/E', 'Jakarta Timur', '021-4602500', 'sales@daikin.co.id'),
('SUP07', 'PT Erajaya Swasembada Tbk', 'Jl. Gedong Panjang No. 29-31', 'Jakarta Barat', '021-6905788', 'b2b@erajaya.com'),
('SUP08', 'PT Sony Indonesia', 'Jl. Jend. Sudirman Kav. 52-53', 'Jakarta Selatan', '021-5150900', 'dealer@sony.co.id'),
('SUP09', 'PT Philips Indonesia Commercial', 'Jl. Buncit Raya Kav. 99', 'Jakarta Selatan', '021-7940040', 'dealer@philips.co.id');

INSERT INTO public.cabang (id_cabang, nama_cabang, alamat, kota, telepon, jam_operasional) VALUES
('CBG01', 'Cabang Kertajaya Indah', 'Jl. Dr. Ir. H. Soekarno No. 35C', 'Surabaya', '031-7321212', 'Senin - Minggu, 10.00 - 21.30'),
('CBG02', 'Cabang Bukit Darmo Boulevard', 'Jl. Mayjen Yono Suwoyo No. 12', 'Surabaya', '031-7321212', 'Senin - Minggu, 10.00 - 21.30'),
('CBG03', 'Cabang BG Junction', 'BG Junction Lt. 1 C 95-97, Jl. Bubutan No. 1', 'Surabaya', '031-7321212', 'Senin - Minggu, 10.00 - 22.00'),
('CBG04', 'Cabang Sidoarjo', 'Jl. Ahmad Yani No. 13, Sidokumpul', 'Sidoarjo', '031-7321212', 'Senin - Minggu, 10.00 - 21.30'),
('CBG05', 'Cabang Malang', 'Jl. Letjend S. Parman No. 94, Blimbing', 'Malang', '0341-403111', 'Senin - Minggu, 10.00 - 21.30'),
('CBG06', 'Cabang Pondok Indah', 'Jl. Sultan Iskandar Muda No. 8, Kebayoran Lama', 'Jakarta Selatan', '021-7238723', 'Senin - Minggu, 10.00 - 21.30'),
('CBG07', 'Cabang Bandung', 'Jl. Diponegoro No. 2, Citarum', 'Bandung', '022-7321212', 'Senin - Minggu, 10.00 - 21.30'),
('CBG08', 'Cabang Pakuwon Mall Jogja', 'Pakuwon Mall Unit L3-12B, Jl. Ring Road Utara', 'Yogyakarta', '0274-7321212', 'Senin - Minggu, 10.00 - 22.00');

INSERT INTO public.produk (id_produk, id_kategori, id_merek, nama_produk, model, harga_beli, harga_jual, garansi_bulan, deskripsi) VALUES
('PRD001', 'KTG01', 'MRK01', 'Samsung 55" Crystal UHD 4K Smart TV', 'UA55DU8000KXXD', 6300000, 7499000, 36, 'Layar 55 inci 4K, prosesor Crystal 4K, Tizen OS.'),
('PRD002', 'KTG01', 'MRK02', 'LG 43" UHD 4K Smart TV', '43UR7550PSC', 4000000, 4799000, 36, 'Layar 43 inci 4K, webOS, ThinQ AI.'),
('PRD003', 'KTG01', 'MRK05', 'Sony Bravia 65" 4K Google TV', 'KD-65X75K', 11000000, 12999000, 36, 'Layar 65 inci 4K HDR, Google TV, X1 Processor.'),
('PRD004', 'KTG01', 'MRK03', 'Sharp 42" Full HD Android TV', '2T-C42EG1I', 2700000, 3299000, 36, 'Layar 42 inci Full HD, Android TV, Dolby Audio.'),
('PRD005', 'KTG01', 'MRK06', 'Polytron 32" HD Smart TV', 'PLD 32BAG5959', 1700000, 2099000, 60, 'Layar 32 inci HD, Smart TV, garansi 5 tahun.'),
('PRD006', 'KTG02', 'MRK01', 'Samsung Kulkas 2 Pintu 236L Inverter', 'RT20HAR1DSA', 3600000, 4299000, 12, 'Kapasitas 236 liter, Digital Inverter, All-Around Cooling.'),
('PRD007', 'KTG02', 'MRK02', 'LG Kulkas Side by Side 635L', 'GC-X257CSES', 16000000, 18999000, 12, 'Kapasitas 635 liter, InstaView, Linear Inverter.'),
('PRD008', 'KTG02', 'MRK03', 'Sharp Kulkas 1 Pintu 166L', 'SJ-N182N', 1900000, 2299000, 12, 'Kapasitas 166 liter, hemat listrik.'),
('PRD009', 'KTG02', 'MRK04', 'Panasonic Kulkas 2 Pintu 330L', 'NR-BB320Q', 5400000, 6499000, 12, 'Kapasitas 330 liter, Econavi Inverter.'),
('PRD010', 'KTG02', 'MRK06', 'Polytron Kulkas 2 Pintu Belleza 210L', 'PRW 22MN', 2650000, 3199000, 12, 'Kapasitas 210 liter, desain kaca Belleza.'),
('PRD011', 'KTG03', 'MRK01', 'Samsung Mesin Cuci Front Load 9kg', 'WW90T504DAX', 6100000, 7299000, 24, 'Kapasitas 9 kg, EcoBubble, Digital Inverter.'),
('PRD012', 'KTG03', 'MRK02', 'LG Mesin Cuci Top Load 8kg', 'T2108VSPM', 3000000, 3599000, 24, 'Kapasitas 8 kg, Smart Inverter, TurboDrum.'),
('PRD013', 'KTG03', 'MRK03', 'Sharp Mesin Cuci 2 Tabung 9kg', 'ES-T95CR', 1800000, 2199000, 12, 'Kapasitas 9 kg, 2 tabung, anti karat.'),
('PRD014', 'KTG03', 'MRK04', 'Panasonic Mesin Cuci Front Load 8kg', 'NA-V80FX1', 5800000, 6999000, 24, 'Kapasitas 8 kg, Inverter, StainMaster.'),
('PRD015', 'KTG04', 'MRK07', 'Daikin AC 1 PK Inverter', 'FTKQ25UVM4', 5200000, 6199000, 12, 'AC split 1 PK, inverter, R32 ramah lingkungan.'),
('PRD016', 'KTG04', 'MRK04', 'Panasonic AC 1/2 PK Standar', 'CS-PN5WKJ', 3100000, 3749000, 12, 'AC split 1/2 PK, Powerful Mode, hemat energi.'),
('PRD017', 'KTG04', 'MRK03', 'Sharp AC 1 PK Standar', 'AH-A9UCY', 3300000, 3999000, 12, 'AC split 1 PK, Jet Stream, Plasmacluster.'),
('PRD018', 'KTG04', 'MRK02', 'LG AC 1 PK Dual Inverter', 'T10EV4', 4600000, 5499000, 12, 'AC split 1 PK, Dual Inverter, ThinQ.'),
('PRD019', 'KTG05', 'MRK01', 'Samsung Galaxy S25 Ultra 12/256GB', 'SM-S938B', 19500000, 21999000, 12, 'Layar 6,9 inci, S Pen, kamera 200 MP.'),
('PRD020', 'KTG05', 'MRK08', 'Apple iPhone 16 Pro 256GB', 'A3293', 18700000, 20999000, 12, 'Chip A18 Pro, layar 6,3 inci, kamera 48 MP.'),
('PRD021', 'KTG05', 'MRK01', 'Samsung Galaxy A56 5G 8/256GB', 'SM-A566E', 5600000, 6499000, 12, 'Layar 6,7 inci Super AMOLED, 5G.'),
('PRD022', 'KTG06', 'MRK09', 'Asus Vivobook 14 Core i5', 'A1404VA', 7700000, 8999000, 24, 'Intel Core i5-1335U, RAM 16 GB, SSD 512 GB.'),
('PRD023', 'KTG06', 'MRK08', 'Apple MacBook Air 13" M3 8/256GB', 'MRXN3ID/A', 15000000, 16999000, 12, 'Chip Apple M3, layar Liquid Retina 13,6 inci.'),
('PRD024', 'KTG06', 'MRK09', 'Asus ROG Strix G16 RTX 4050', 'G614JU', 20000000, 22999000, 24, 'Intel Core i7-13650HX, RTX 4050, layar 165 Hz.'),
('PRD025', 'KTG07', 'MRK05', 'Sony WH-1000XM5 Noise Cancelling', 'WH-1000XM5', 5000000, 5999000, 12, 'Headphone nirkabel dengan noise cancelling terbaik.'),
('PRD026', 'KTG07', 'MRK06', 'Polytron Speaker Aktif Bluetooth', 'PAS 8E28', 2000000, 2499000, 60, 'Speaker aktif 2 x 8 inci, Bluetooth, karaoke.'),
('PRD027', 'KTG07', 'MRK02', 'LG XBOOM Party Speaker', 'XL5S', 4200000, 4999000, 12, 'Party speaker 200 W, lampu LED, tahan cipratan air.'),
('PRD028', 'KTG08', 'MRK03', 'Sharp Rice Cooker 1,8L', 'KS-N18ME', 380000, 499000, 12, 'Kapasitas 1,8 liter, 3 in 1, panci anti lengket.'),
('PRD029', 'KTG08', 'MRK04', 'Panasonic Microwave 25L', 'NN-ST34NB', 1300000, 1599000, 12, 'Kapasitas 25 liter, 800 W, kontrol digital.'),
('PRD030', 'KTG08', 'MRK10', 'Philips Air Fryer 4,1L', 'HD9252', 1100000, 1399000, 24, 'Kapasitas 4,1 liter, Rapid Air, tanpa minyak.');

UPDATE public.produk SET gambar_url = '/images/kategori/' || lower(id_kategori) || '.jpg';

INSERT INTO public.jasa_instalasi
  (id_jasa, id_kategori, nama_jasa, deskripsi, cakupan, gambar_url, status)
VALUES
('JSI001', 'KTG04', 'Instalasi AC', 'Konsultasi posisi unit indoor dan outdoor, jalur pipa, serta kebutuhan pemasangan AC.', 'Pemasangan unit & pemeriksaan fungsi', '/images/kategori/ktg04.jpg', 'Aktif'),
('JSI002', 'KTG01', 'Instalasi TV', 'Konsultasi penempatan televisi, pemasangan bracket, dan pengaturan awal perangkat.', 'Penempatan TV & pengaturan awal', '/images/kategori/ktg01.jpg', 'Aktif'),
('JSI003', 'KTG03', 'Instalasi Mesin Cuci', 'Konsultasi penempatan mesin, sambungan air, dan saluran pembuangan sesuai kondisi rumah.', 'Sambungan air & uji fungsi', '/images/kategori/ktg03.jpg', 'Aktif');

-- Stok awal setiap produk di setiap cabang (rumus tetap agar hasilnya selalu sama: 3 s/d 22 unit)
INSERT INTO public.stok (id_cabang, id_produk, jumlah)
SELECT c.id_cabang, p.id_produk,
       ((substring(c.id_cabang FROM 4)::int * 7 + substring(p.id_produk FROM 4)::int * 3) % 20) + 3
FROM public.cabang c CROSS JOIN public.produk p;

INSERT INTO public.pelanggan (id_pelanggan, nama_pelanggan, no_hp, email, alamat, kota, tanggal_daftar) VALUES
('PLG001', 'Budi Santoso', '081234567801', 'budi.santoso@gmail.com', 'Jl. Manyar Kertoarjo No. 12', 'Surabaya', '2025-01-10'),
('PLG002', 'Siti Rahmawati', '081234567802', 'siti.rahma@gmail.com', 'Jl. Pahlawan No. 45', 'Sidoarjo', '2025-02-14'),
('PLG003', 'Andi Wijaya', '081234567803', 'andi.wijaya@yahoo.com', 'Jl. Soekarno Hatta No. 8', 'Malang', '2025-03-02'),
('PLG004', 'Dewi Lestari', '081234567804', 'dewi.lestari@gmail.com', 'Jl. Metro Pondok Indah No. 21', 'Jakarta Selatan', '2025-03-18'),
('PLG005', 'Rizky Pratama', '081234567805', 'rizky.pratama@gmail.com', 'Jl. Raya Darmo No. 77', 'Surabaya', '2025-04-05'),
('PLG006', 'Fitri Handayani', '081234567806', 'fitri.handayani@gmail.com', 'Jl. Dago No. 103', 'Bandung', '2025-04-22'),
('PLG007', 'Hendra Gunawan', '081234567807', 'hendra.gunawan@outlook.com', 'Jl. Kertajaya Indah No. 9', 'Surabaya', '2025-05-11'),
('PLG008', 'Maya Sari', '081234567808', 'maya.sari@gmail.com', 'Jl. Kaliurang Km 5', 'Yogyakarta', '2025-06-01'),
('PLG009', 'Agus Setiawan', '081234567809', 'agus.setiawan@gmail.com', 'Jl. Gajah Mada No. 15', 'Sidoarjo', '2025-06-19'),
('PLG010', 'Linda Kusuma', '081234567810', 'linda.kusuma@gmail.com', 'Jl. Ijen No. 30', 'Malang', '2025-07-07'),
('PLG011', 'Yoga Firmansyah', '081234567811', 'yoga.firmansyah@gmail.com', 'Jl. Fatmawati No. 56', 'Jakarta Selatan', '2025-08-12'),
('PLG012', 'Nurul Hidayah', '081234567812', 'nurul.hidayah@gmail.com', 'Jl. Tunjungan No. 4', 'Surabaya', '2025-09-03'),
('PLG013', 'Kevin Tanoto', '081234567813', 'kevin.tanoto@gmail.com', 'Jl. Citraland Utama No. 18', 'Surabaya', '2025-10-20'),
('PLG014', 'Ratna Dewi', '081234567814', 'ratna.dewi@gmail.com', 'Jl. Buah Batu No. 66', 'Bandung', '2025-11-08'),
('PLG015', 'Fajar Nugroho', '081234567815', 'fajar.nugroho@gmail.com', 'Jl. Malioboro No. 20', 'Yogyakarta', '2025-12-15');

INSERT INTO public.karyawan (id_karyawan, id_cabang, nama_karyawan, jabatan, no_hp, email, tanggal_masuk, gaji) VALUES
('KRY001', 'CBG01', 'Teguh Wibisono', 'Kepala Toko', '082110000001', 'teguh.w@nusaelektronika.id', '2018-03-01', 9500000),
('KRY002', 'CBG01', 'Intan Permata', 'Sales', '082110000002', 'intan.p@nusaelektronika.id', '2022-07-11', 5200000),
('KRY003', 'CBG02', 'Bambang Sutrisno', 'Kepala Toko', '082110000003', 'bambang.s@nusaelektronika.id', '2017-05-15', 9500000),
('KRY004', 'CBG02', 'Ayu Wulandari', 'Sales', '082110000004', 'ayu.w@nusaelektronika.id', '2023-01-09', 5200000),
('KRY005', 'CBG03', 'Rudi Hartanto', 'Kepala Toko', '082110000005', 'rudi.h@nusaelektronika.id', '2019-02-20', 9500000),
('KRY006', 'CBG03', 'Dimas Saputra', 'Sales', '082110000006', 'dimas.s@nusaelektronika.id', '2023-04-03', 5200000),
('KRY007', 'CBG04', 'Sri Wahyuni', 'Kepala Toko', '082110000007', 'sri.w@nusaelektronika.id', '2018-09-10', 9000000),
('KRY008', 'CBG04', 'Eko Prasetyo', 'Sales', '082110000008', 'eko.p@nusaelektronika.id', '2022-10-17', 5000000),
('KRY009', 'CBG05', 'Joko Susilo', 'Kepala Toko', '082110000009', 'joko.s@nusaelektronika.id', '2019-06-24', 8500000),
('KRY010', 'CBG05', 'Putri Ayuningtyas', 'Sales', '082110000010', 'putri.a@nusaelektronika.id', '2024-02-05', 4200000),
('KRY011', 'CBG06', 'Michael Halim', 'Kepala Toko', '082110000011', 'michael.h@nusaelektronika.id', '2016-11-01', 11000000),
('KRY012', 'CBG06', 'Clara Natalia', 'Sales', '082110000012', 'clara.n@nusaelektronika.id', '2023-08-14', 5800000),
('KRY013', 'CBG07', 'Asep Sunandar', 'Kepala Toko', '082110000013', 'asep.s@nusaelektronika.id', '2020-01-13', 8500000),
('KRY014', 'CBG07', 'Rina Marlina', 'Sales', '082110000014', 'rina.m@nusaelektronika.id', '2024-05-20', 4500000),
('KRY015', 'CBG08', 'Bayu Aji', 'Kepala Toko', '082110000015', 'bayu.a@nusaelektronika.id', '2021-03-08', 8000000),
('KRY016', 'CBG08', 'Lestari Puspita', 'Sales', '082110000016', 'lestari.p@nusaelektronika.id', '2024-09-02', 3800000);

INSERT INTO public.penjualan (id_penjualan, tanggal, id_pelanggan, id_karyawan, id_cabang, kanal, metode_pembayaran, status) VALUES
('PJL0001', '2026-09-02 10:15:00+07', 'PLG001', 'KRY002', 'CBG01', 'Toko', 'Kartu Kredit', 'Selesai'),
('PJL0002', '2026-09-05 13:40:00+07', 'PLG002', 'KRY008', 'CBG04', 'Toko', 'Debit', 'Selesai'),
('PJL0003', '2026-09-08 16:05:00+07', 'PLG003', 'KRY010', 'CBG05', 'Toko', 'Tunai', 'Selesai'),
('PJL0004', '2026-09-12 11:20:00+07', 'PLG004', 'KRY012', 'CBG06', 'Toko', 'Kartu Kredit', 'Selesai'),
('PJL0005', '2026-09-15 20:30:00+07', 'PLG005', NULL, 'CBG01', 'Online', 'Transfer Bank', 'Selesai'),
('PJL0006', '2026-09-20 14:10:00+07', 'PLG006', 'KRY014', 'CBG07', 'Toko', 'QRIS', 'Selesai'),
('PJL0007', '2026-09-26 17:45:00+07', 'PLG007', 'KRY004', 'CBG02', 'Toko', 'Kartu Kredit', 'Selesai'),
('PJL0008', '2026-10-01 12:00:00+07', 'PLG008', 'KRY016', 'CBG08', 'Toko', 'Debit', 'Selesai'),
('PJL0009', '2026-10-04 21:15:00+07', 'PLG001', NULL, 'CBG01', 'Online', 'QRIS', 'Selesai'),
('PJL0010', '2026-10-09 10:50:00+07', 'PLG009', 'KRY008', 'CBG04', 'Toko', 'Tunai', 'Selesai'),
('PJL0011', '2026-10-13 15:25:00+07', 'PLG010', 'KRY010', 'CBG05', 'Toko', 'Kartu Kredit', 'Selesai'),
('PJL0012', '2026-10-18 18:35:00+07', 'PLG011', 'KRY012', 'CBG06', 'Toko', 'Transfer Bank', 'Selesai'),
('PJL0013', '2026-10-22 13:05:00+07', 'PLG012', 'KRY006', 'CBG03', 'Toko', 'QRIS', 'Selesai'),
('PJL0014', '2026-10-27 19:40:00+07', 'PLG013', 'KRY002', 'CBG01', 'Toko', 'Kartu Kredit', 'Selesai'),
('PJL0015', '2026-11-01 11:30:00+07', 'PLG014', 'KRY014', 'CBG07', 'Toko', 'Debit', 'Selesai'),
('PJL0016', '2026-11-04 20:55:00+07', 'PLG015', NULL, 'CBG08', 'Online', 'Transfer Bank', 'Selesai'),
('PJL0017', '2026-11-07 16:15:00+07', 'PLG005', 'KRY004', 'CBG02', 'Toko', 'Kartu Kredit', 'Selesai'),
('PJL0018', '2026-11-10 14:45:00+07', 'PLG007', 'KRY006', 'CBG03', 'Toko', 'Tunai', 'Selesai'),
('PJL0019', '2026-11-13 22:05:00+07', 'PLG004', NULL, 'CBG06', 'Online', 'Kartu Kredit', 'Diproses'),
('PJL0020', '2026-11-15 12:25:00+07', 'PLG002', 'KRY008', 'CBG04', 'Toko', 'QRIS', 'Selesai');

-- Harga satuan diambil dari harga_jual produk saat transaksi
INSERT INTO public.detail_penjualan (id_detail_penjualan, id_penjualan, id_produk, jumlah, harga_satuan)
SELECT v.id_detail, v.id_penjualan, v.id_produk, v.jumlah, p.harga_jual
FROM (VALUES
  ('DPJ0001', 'PJL0001', 'PRD001', 1), ('DPJ0002', 'PJL0001', 'PRD028', 1),
  ('DPJ0003', 'PJL0002', 'PRD006', 1),
  ('DPJ0004', 'PJL0003', 'PRD015', 2),
  ('DPJ0005', 'PJL0004', 'PRD019', 1), ('DPJ0006', 'PJL0004', 'PRD025', 1),
  ('DPJ0007', 'PJL0005', 'PRD021', 2),
  ('DPJ0008', 'PJL0006', 'PRD012', 1), ('DPJ0009', 'PJL0006', 'PRD029', 1),
  ('DPJ0010', 'PJL0007', 'PRD023', 1),
  ('DPJ0011', 'PJL0008', 'PRD004', 1), ('DPJ0012', 'PJL0008', 'PRD030', 1),
  ('DPJ0013', 'PJL0009', 'PRD028', 2),
  ('DPJ0014', 'PJL0010', 'PRD013', 1),
  ('DPJ0015', 'PJL0011', 'PRD018', 1), ('DPJ0016', 'PJL0011', 'PRD017', 1),
  ('DPJ0017', 'PJL0012', 'PRD003', 1),
  ('DPJ0018', 'PJL0013', 'PRD022', 1), ('DPJ0019', 'PJL0013', 'PRD026', 1),
  ('DPJ0020', 'PJL0014', 'PRD007', 1),
  ('DPJ0021', 'PJL0015', 'PRD016', 2),
  ('DPJ0022', 'PJL0016', 'PRD020', 1),
  ('DPJ0023', 'PJL0017', 'PRD011', 1), ('DPJ0024', 'PJL0017', 'PRD030', 1),
  ('DPJ0025', 'PJL0018', 'PRD005', 2),
  ('DPJ0026', 'PJL0019', 'PRD024', 1),
  ('DPJ0027', 'PJL0020', 'PRD002', 1), ('DPJ0028', 'PJL0020', 'PRD028', 1)
) AS v(id_detail, id_penjualan, id_produk, jumlah)
JOIN public.produk p ON p.id_produk = v.id_produk;

INSERT INTO public.pembelian (id_pembelian, tanggal, id_supplier, id_cabang, id_karyawan, status) VALUES
('PBL0001', '2026-08-20 09:00:00+07', 'SUP01', 'CBG01', 'KRY001', 'Diterima'),
('PBL0002', '2026-08-25 09:30:00+07', 'SUP02', 'CBG06', 'KRY011', 'Diterima'),
('PBL0003', '2026-09-01 10:00:00+07', 'SUP03', 'CBG04', 'KRY007', 'Diterima'),
('PBL0004', '2026-09-10 10:30:00+07', 'SUP04', 'CBG05', 'KRY009', 'Diterima'),
('PBL0005', '2026-09-18 09:15:00+07', 'SUP05', 'CBG03', 'KRY005', 'Diterima'),
('PBL0006', '2026-10-02 11:00:00+07', 'SUP06', 'CBG02', 'KRY003', 'Diterima'),
('PBL0007', '2026-10-15 09:45:00+07', 'SUP07', 'CBG06', 'KRY011', 'Diterima'),
('PBL0008', '2026-11-05 10:20:00+07', 'SUP08', 'CBG07', 'KRY013', 'Diterima'),
('PBL0009', '2026-11-12 13:00:00+07', 'SUP09', 'CBG08', 'KRY015', 'Diterima');

-- Harga satuan diambil dari harga_beli produk
INSERT INTO public.detail_pembelian (id_detail_pembelian, id_pembelian, id_produk, jumlah, harga_satuan)
SELECT v.id_detail, v.id_pembelian, v.id_produk, v.jumlah, p.harga_beli
FROM (VALUES
  ('DPB0001', 'PBL0001', 'PRD001', 5), ('DPB0002', 'PBL0001', 'PRD006', 5), ('DPB0003', 'PBL0001', 'PRD019', 3),
  ('DPB0004', 'PBL0002', 'PRD002', 4), ('DPB0005', 'PBL0002', 'PRD018', 4),
  ('DPB0006', 'PBL0003', 'PRD004', 6), ('DPB0007', 'PBL0003', 'PRD028', 10),
  ('DPB0008', 'PBL0004', 'PRD016', 6), ('DPB0009', 'PBL0004', 'PRD029', 5),
  ('DPB0010', 'PBL0005', 'PRD005', 8), ('DPB0011', 'PBL0005', 'PRD026', 4),
  ('DPB0012', 'PBL0006', 'PRD015', 5),
  ('DPB0013', 'PBL0007', 'PRD020', 3), ('DPB0014', 'PBL0007', 'PRD023', 3), ('DPB0015', 'PBL0007', 'PRD022', 4),
  ('DPB0016', 'PBL0008', 'PRD003', 2), ('DPB0017', 'PBL0008', 'PRD025', 4),
  ('DPB0018', 'PBL0009', 'PRD030', 6)
) AS v(id_detail, id_pembelian, id_produk, jumlah)
JOIN public.produk p ON p.id_produk = v.id_produk;

-- Hitung total transaksi dari detailnya
UPDATE public.penjualan pj SET total = COALESCE((SELECT SUM(d.subtotal) FROM public.detail_penjualan d WHERE d.id_penjualan = pj.id_penjualan), 0);
UPDATE public.pembelian pb SET total = COALESCE((SELECT SUM(d.subtotal) FROM public.detail_pembelian d WHERE d.id_pembelian = pb.id_pembelian), 0);

-- =====================================================================
-- TRIGGER: STOK & TOTAL OTOMATIS (dibuat setelah data awal)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.fn_detail_penjualan_masuk()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
END $$;

CREATE TRIGGER trg_detail_penjualan_masuk
AFTER INSERT ON public.detail_penjualan
FOR EACH ROW EXECUTE FUNCTION public.fn_detail_penjualan_masuk();

CREATE OR REPLACE FUNCTION public.fn_detail_pembelian_masuk()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
DECLARE v_cabang TEXT;
BEGIN
  SELECT id_cabang INTO v_cabang FROM public.pembelian WHERE id_pembelian = NEW.id_pembelian;
  INSERT INTO public.stok (id_cabang, id_produk, jumlah) VALUES (v_cabang, NEW.id_produk, NEW.jumlah)
  ON CONFLICT (id_cabang, id_produk) DO UPDATE SET jumlah = public.stok.jumlah + EXCLUDED.jumlah;
  UPDATE public.pembelian SET total = total + NEW.subtotal WHERE id_pembelian = NEW.id_pembelian;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_detail_pembelian_masuk
AFTER INSERT ON public.detail_pembelian
FOR EACH ROW EXECUTE FUNCTION public.fn_detail_pembelian_masuk();

-- Jika penjualan dibatalkan, stok dikembalikan ke cabang
CREATE OR REPLACE FUNCTION public.fn_penjualan_dibatalkan()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = 'Dibatalkan' AND OLD.status <> 'Dibatalkan' THEN
    UPDATE public.stok s SET jumlah = s.jumlah + d.jumlah
      FROM public.detail_penjualan d
     WHERE d.id_penjualan = NEW.id_penjualan AND s.id_produk = d.id_produk AND s.id_cabang = NEW.id_cabang;
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER trg_penjualan_dibatalkan
AFTER UPDATE OF status ON public.penjualan
FOR EACH ROW EXECUTE FUNCTION public.fn_penjualan_dibatalkan();

-- Pesanan online dari website (pelanggan dicari berdasarkan no HP, dibuat bila belum ada)
CREATE OR REPLACE FUNCTION public.buat_penjualan_online(
  p_nama TEXT, p_no_hp TEXT, p_email TEXT, p_alamat TEXT, p_kota TEXT,
  p_id_cabang TEXT, p_metode TEXT, p_items JSONB)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_pelanggan TEXT;
  v_penjualan TEXT;
  v_item JSONB;
  v_stok INT;
BEGIN
  IF p_items IS NULL OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Keranjang kosong';
  END IF;

  SELECT id_pelanggan INTO v_pelanggan FROM public.pelanggan WHERE no_hp = p_no_hp;
  IF v_pelanggan IS NULL THEN
    INSERT INTO public.pelanggan (nama_pelanggan, no_hp, email, alamat, kota)
    VALUES (p_nama, p_no_hp, p_email, p_alamat, p_kota)
    RETURNING id_pelanggan INTO v_pelanggan;
  END IF;

  INSERT INTO public.penjualan (id_pelanggan, id_cabang, kanal, metode_pembayaran, status)
  VALUES (v_pelanggan, p_id_cabang, 'Online', p_metode, 'Diproses')
  RETURNING id_penjualan INTO v_penjualan;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    SELECT jumlah INTO v_stok FROM public.stok
     WHERE id_cabang = p_id_cabang AND id_produk = v_item->>'id_produk' FOR UPDATE;
    IF COALESCE(v_stok, 0) < (v_item->>'jumlah')::INT THEN
      RAISE EXCEPTION 'Stok produk % di cabang % tidak cukup', v_item->>'id_produk', p_id_cabang;
    END IF;
    INSERT INTO public.detail_penjualan (id_penjualan, id_produk, jumlah, harga_satuan)
    SELECT v_penjualan, p.id_produk, (v_item->>'jumlah')::INT, p.harga_jual
      FROM public.produk p WHERE p.id_produk = v_item->>'id_produk' AND p.status = 'Aktif';
  END LOOP;

  RETURN v_penjualan;
END $$;

-- =====================================================================
-- QUERY LAPORAN (VIEW) - dipakai langsung oleh prototype
-- =====================================================================
CREATE VIEW public.v_katalog_produk AS
SELECT p.id_produk, p.nama_produk, p.model, k.id_kategori, k.nama_kategori, m.id_merek, m.nama_merek,
       p.harga_jual, p.garansi_bulan, p.gambar_url, p.status, COALESCE(SUM(s.jumlah), 0) AS total_stok
FROM produk p
JOIN kategori k ON k.id_kategori = p.id_kategori
JOIN merek m ON m.id_merek = p.id_merek
LEFT JOIN stok s ON s.id_produk = p.id_produk
GROUP BY p.id_produk, k.id_kategori, m.id_merek;

CREATE VIEW public.v_stok_per_cabang AS
SELECT c.id_cabang, c.nama_cabang, p.id_produk, p.nama_produk, s.jumlah
FROM stok s
JOIN cabang c ON c.id_cabang = s.id_cabang
JOIN produk p ON p.id_produk = s.id_produk
ORDER BY c.id_cabang, p.id_produk;

CREATE VIEW public.v_penjualan_per_cabang AS
SELECT c.id_cabang, c.nama_cabang, c.kota, COUNT(pj.id_penjualan) AS jumlah_transaksi,
       COALESCE(SUM(pj.total), 0) AS total_omzet
FROM cabang c
LEFT JOIN penjualan pj ON pj.id_cabang = c.id_cabang AND pj.status <> 'Dibatalkan'
GROUP BY c.id_cabang
ORDER BY total_omzet DESC;

CREATE VIEW public.v_produk_terlaris AS
SELECT p.id_produk, p.nama_produk, m.nama_merek, SUM(d.jumlah) AS total_terjual,
       SUM(d.subtotal) AS total_pendapatan
FROM detail_penjualan d
JOIN penjualan pj ON pj.id_penjualan = d.id_penjualan
JOIN produk p ON p.id_produk = d.id_produk
JOIN merek m ON m.id_merek = p.id_merek
WHERE pj.status <> 'Dibatalkan'
GROUP BY p.id_produk, m.nama_merek
ORDER BY total_terjual DESC, total_pendapatan DESC;

CREATE VIEW public.v_penjualan_per_bulan AS
SELECT to_char(pj.tanggal, 'YYYY-MM') AS bulan, COUNT(*) AS jumlah_transaksi, SUM(pj.total) AS total_omzet
FROM penjualan pj
WHERE pj.status <> 'Dibatalkan'
GROUP BY to_char(pj.tanggal, 'YYYY-MM')
ORDER BY bulan;

CREATE VIEW public.v_pelanggan_teratas AS
SELECT pl.id_pelanggan, pl.nama_pelanggan, pl.kota, COUNT(pj.id_penjualan) AS jumlah_transaksi,
       SUM(pj.total) AS total_belanja
FROM pelanggan pl
JOIN penjualan pj ON pj.id_pelanggan = pl.id_pelanggan
WHERE pj.status <> 'Dibatalkan'
GROUP BY pl.id_pelanggan
ORDER BY total_belanja DESC;

CREATE VIEW public.v_stok_menipis AS
SELECT c.id_cabang, c.nama_cabang, p.id_produk, p.nama_produk, s.jumlah
FROM stok s
JOIN cabang c ON c.id_cabang = s.id_cabang
JOIN produk p ON p.id_produk = s.id_produk
WHERE s.jumlah < 5
ORDER BY s.jumlah, c.id_cabang;

CREATE VIEW public.v_pembelian_per_supplier AS
SELECT sp.id_supplier, sp.nama_supplier, COUNT(pb.id_pembelian) AS jumlah_pembelian,
       COALESCE(SUM(pb.total), 0) AS total_pembelian
FROM supplier sp
LEFT JOIN pembelian pb ON pb.id_supplier = sp.id_supplier
GROUP BY sp.id_supplier
ORDER BY total_pembelian DESC;

CREATE VIEW public.v_kinerja_karyawan AS
SELECT k.id_karyawan, k.nama_karyawan, k.jabatan, c.nama_cabang, COUNT(pj.id_penjualan) AS jumlah_transaksi,
       COALESCE(SUM(pj.total), 0) AS total_penjualan
FROM karyawan k
JOIN cabang c ON c.id_cabang = k.id_cabang
LEFT JOIN penjualan pj ON pj.id_karyawan = k.id_karyawan AND pj.status <> 'Dibatalkan'
GROUP BY k.id_karyawan, c.nama_cabang
ORDER BY total_penjualan DESC;
