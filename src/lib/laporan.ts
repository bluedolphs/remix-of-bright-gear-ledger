/**
 * Query laporan. Teks `sql` di sini harus sama persis dengan isi
 * CREATE VIEW di drizzle/migrations/0000_migration.sql (dicek oleh test).
 * Prototype membaca hasilnya lewat view yang sama.
 */
export type Laporan = {
  kode: string;
  view:
    | "v_katalog_produk"
    | "v_stok_per_cabang"
    | "v_penjualan_per_cabang"
    | "v_produk_terlaris"
    | "v_penjualan_per_bulan"
    | "v_pelanggan_teratas"
    | "v_stok_menipis"
    | "v_pembelian_per_supplier"
    | "v_kinerja_karyawan";
  judul: string;
  penjelasan: string;
  dipakaiDi: string;
  sql: string;
};

export const LAPORAN: Laporan[] = [
  {
    kode: "Q01",
    view: "v_katalog_produk",
    judul: "Katalog produk + total stok",
    penjelasan: "Menggabungkan produk, kategori, dan merek, lalu menjumlahkan stok dari semua cabang.",
    dipakaiDi: "Halaman Produk & Beranda (toko online)",
    sql: `SELECT p.id_produk, p.nama_produk, p.model, k.id_kategori, k.nama_kategori, m.id_merek, m.nama_merek,
       p.harga_jual, p.garansi_bulan, p.gambar_url, p.status, COALESCE(SUM(s.jumlah), 0) AS total_stok
FROM produk p
JOIN kategori k ON k.id_kategori = p.id_kategori
JOIN merek m ON m.id_merek = p.id_merek
LEFT JOIN stok s ON s.id_produk = p.id_produk
GROUP BY p.id_produk, k.id_kategori, m.id_merek;`,
  },
  {
    kode: "Q02",
    view: "v_stok_per_cabang",
    judul: "Stok per cabang",
    penjelasan: "Jumlah stok setiap produk di setiap cabang.",
    dipakaiDi: "Detail produk (toko online) & menu Stok (admin)",
    sql: `SELECT c.id_cabang, c.nama_cabang, p.id_produk, p.nama_produk, s.jumlah
FROM stok s
JOIN cabang c ON c.id_cabang = s.id_cabang
JOIN produk p ON p.id_produk = s.id_produk
ORDER BY c.id_cabang, p.id_produk;`,
  },
  {
    kode: "Q03",
    view: "v_penjualan_per_cabang",
    judul: "Omzet per cabang",
    penjelasan: "Jumlah transaksi dan total omzet tiap cabang (transaksi batal tidak dihitung).",
    dipakaiDi: "Dashboard admin",
    sql: `SELECT c.id_cabang, c.nama_cabang, c.kota, COUNT(pj.id_penjualan) AS jumlah_transaksi,
       COALESCE(SUM(pj.total), 0) AS total_omzet
FROM cabang c
LEFT JOIN penjualan pj ON pj.id_cabang = c.id_cabang AND pj.status <> 'Dibatalkan'
GROUP BY c.id_cabang
ORDER BY total_omzet DESC;`,
  },
  {
    kode: "Q04",
    view: "v_produk_terlaris",
    judul: "Produk terlaris",
    penjelasan: "Total unit terjual dan pendapatan per produk.",
    dipakaiDi: "Dashboard admin & Beranda",
    sql: `SELECT p.id_produk, p.nama_produk, m.nama_merek, SUM(d.jumlah) AS total_terjual,
       SUM(d.subtotal) AS total_pendapatan
FROM detail_penjualan d
JOIN penjualan pj ON pj.id_penjualan = d.id_penjualan
JOIN produk p ON p.id_produk = d.id_produk
JOIN merek m ON m.id_merek = p.id_merek
WHERE pj.status <> 'Dibatalkan'
GROUP BY p.id_produk, m.nama_merek
ORDER BY total_terjual DESC, total_pendapatan DESC;`,
  },
  {
    kode: "Q05",
    view: "v_penjualan_per_bulan",
    judul: "Penjualan per bulan",
    penjelasan: "Rekap jumlah transaksi dan omzet setiap bulan.",
    dipakaiDi: "Grafik di Dashboard admin",
    sql: `SELECT to_char(pj.tanggal, 'YYYY-MM') AS bulan, COUNT(*) AS jumlah_transaksi, SUM(pj.total) AS total_omzet
FROM penjualan pj
WHERE pj.status <> 'Dibatalkan'
GROUP BY to_char(pj.tanggal, 'YYYY-MM')
ORDER BY bulan;`,
  },
  {
    kode: "Q06",
    view: "v_pelanggan_teratas",
    judul: "Pelanggan dengan belanja terbesar",
    penjelasan: "Total belanja dan jumlah transaksi setiap pelanggan.",
    dipakaiDi: "Menu Pelanggan (admin)",
    sql: `SELECT pl.id_pelanggan, pl.nama_pelanggan, pl.kota, COUNT(pj.id_penjualan) AS jumlah_transaksi,
       SUM(pj.total) AS total_belanja
FROM pelanggan pl
JOIN penjualan pj ON pj.id_pelanggan = pl.id_pelanggan
WHERE pj.status <> 'Dibatalkan'
GROUP BY pl.id_pelanggan
ORDER BY total_belanja DESC;`,
  },
  {
    kode: "Q07",
    view: "v_stok_menipis",
    judul: "Stok menipis (< 5 unit)",
    penjelasan: "Produk yang perlu segera dipesan ulang ke supplier.",
    dipakaiDi: "Dashboard admin",
    sql: `SELECT c.id_cabang, c.nama_cabang, p.id_produk, p.nama_produk, s.jumlah
FROM stok s
JOIN cabang c ON c.id_cabang = s.id_cabang
JOIN produk p ON p.id_produk = s.id_produk
WHERE s.jumlah < 5
ORDER BY s.jumlah, c.id_cabang;`,
  },
  {
    kode: "Q08",
    view: "v_pembelian_per_supplier",
    judul: "Pembelian per supplier",
    penjelasan: "Total nilai pembelian barang ke setiap supplier.",
    dipakaiDi: "Menu Supplier (admin)",
    sql: `SELECT sp.id_supplier, sp.nama_supplier, COUNT(pb.id_pembelian) AS jumlah_pembelian,
       COALESCE(SUM(pb.total), 0) AS total_pembelian
FROM supplier sp
LEFT JOIN pembelian pb ON pb.id_supplier = sp.id_supplier
GROUP BY sp.id_supplier
ORDER BY total_pembelian DESC;`,
  },
  {
    kode: "Q09",
    view: "v_kinerja_karyawan",
    judul: "Kinerja penjualan karyawan",
    penjelasan: "Jumlah transaksi dan total penjualan yang dilayani tiap karyawan.",
    dipakaiDi: "Menu Karyawan (admin)",
    sql: `SELECT k.id_karyawan, k.nama_karyawan, k.jabatan, c.nama_cabang, COUNT(pj.id_penjualan) AS jumlah_transaksi,
       COALESCE(SUM(pj.total), 0) AS total_penjualan
FROM karyawan k
JOIN cabang c ON c.id_cabang = k.id_cabang
LEFT JOIN penjualan pj ON pj.id_karyawan = k.id_karyawan AND pj.status <> 'Dibatalkan'
GROUP BY k.id_karyawan, c.nama_cabang
ORDER BY total_penjualan DESC;`,
  },
];

export function laporanByView(view: Laporan["view"]): Laporan {
  const l = LAPORAN.find((x) => x.view === view);
  if (!l) throw new Error(`Laporan ${view} tidak ditemukan`);
  return l;
}
