/**
 * Isi file Excel untuk laporan Penjualan, Stok, dan Pembelian.
 * Ringkasan memakai view yang sama dengan menu Query SQL (Q02-Q08), jadi angkanya sama dengan database.
 */
import { barisExcel, hurufKolom, keJamJakarta, type LembarExcel } from "@/lib/ekspor-excel";

type Nama<K extends string> = { [P in K]: string } | null;
type Num = number | string | null;

export type TransaksiPenjualan = {
  id_penjualan: string;
  tanggal: string;
  id_pelanggan: string;
  pelanggan: Nama<"nama_pelanggan">;
  id_cabang: string;
  cabang: Nama<"nama_cabang">;
  id_karyawan: string | null;
  karyawan: Nama<"nama_karyawan">;
  kanal: string;
  metode_pembayaran: string;
  status: string;
  total: Num;
  detail_penjualan: { id_detail_penjualan: string; id_produk: string; jumlah: number; harga_satuan: Num; subtotal: Num; produk: Nama<"nama_produk"> }[];
  penjualan_jasa?: { id_jasa: string; status: string; jasa_instalasi: Nama<"nama_jasa"> }[];
};

export type TransaksiPembelian = {
  id_pembelian: string;
  tanggal: string;
  id_supplier: string;
  supplier: Nama<"nama_supplier">;
  id_cabang: string;
  cabang: Nama<"nama_cabang">;
  id_karyawan: string | null;
  karyawan: Nama<"nama_karyawan">;
  status: string;
  total: Num;
  detail_pembelian: { id_detail_pembelian: string; id_produk: string; jumlah: number; harga_satuan: Num; subtotal: Num; produk: Nama<"nama_produk"> }[];
};

type Row = Record<string, string | number | null>;
const ambil = (r: Row, ...keys: string[]) => keys.map((k) => r[k] ?? null);
const n = (v: Num | undefined) => (v === null || v === undefined ? null : Number(v));
const urut = <T extends Record<string, unknown>>(rows: T[], key: keyof T) =>
  [...rows].sort((a, b) => String(a[key]).localeCompare(String(b[key])));

export function laporanPenjualan(d: { transaksi: TransaksiPenjualan[]; perCabang: Row[]; perBulan: Row[]; terlaris: Row[] }): LembarExcel[] {
  const transaksi = urut(d.transaksi, "id_penjualan");
  return [
    {
      nama: "Transaksi",
      judul: "Laporan Penjualan - Daftar Transaksi",
      kolomStatusBatal: 10,
      kolom: [
        { label: "id_penjualan", lebar: 13 }, { label: "tanggal", tipe: "tanggal" },
        { label: "id_pelanggan", lebar: 12 }, { label: "nama_pelanggan", lebar: 22 },
        { label: "id_cabang", lebar: 10 }, { label: "nama_cabang", lebar: 24 },
        { label: "id_karyawan", lebar: 12 }, { label: "nama_karyawan", lebar: 20 },
        { label: "kanal", lebar: 9 }, { label: "metode_pembayaran", lebar: 18 },
        { label: "status", lebar: 12 }, { label: "jumlah_barang", tipe: "angka", lebar: 13, jumlahkan: true },
        { label: "total", tipe: "rupiah", jumlahkan: true },
      ],
      baris: transaksi.map((t) => [
        t.id_penjualan, keJamJakarta(t.tanggal), t.id_pelanggan, t.pelanggan?.nama_pelanggan ?? null,
        t.id_cabang, t.cabang?.nama_cabang ?? null, t.id_karyawan, t.karyawan?.nama_karyawan ?? null,
        t.kanal, t.metode_pembayaran, t.status,
        t.detail_penjualan.reduce((s, x) => s + x.jumlah, 0), n(t.total),
      ]),
    },
    {
      nama: "Detail Barang",
      judul: "Laporan Penjualan - Detail Barang (detail_penjualan)",
      kolomStatusBatal: 3,
      kolom: [
        { label: "id_detail_penjualan", lebar: 18 }, { label: "id_penjualan", lebar: 13 }, { label: "tanggal", tipe: "tanggal" },
        { label: "status", lebar: 12 }, { label: "id_produk", lebar: 10 }, { label: "nama_produk", lebar: 36 },
        { label: "jumlah", tipe: "angka", jumlahkan: true }, { label: "harga_satuan", tipe: "rupiah" },
        { label: "subtotal", tipe: "rupiah", jumlahkan: true },
      ],
      baris: transaksi.flatMap((t) =>
        urut(t.detail_penjualan, "id_detail_penjualan").map((x) => [
          x.id_detail_penjualan, t.id_penjualan, keJamJakarta(t.tanggal), t.status, x.id_produk,
          x.produk?.nama_produk ?? null, x.jumlah, n(x.harga_satuan), n(x.subtotal) ?? x.jumlah * Number(x.harga_satuan),
        ]),
      ),
    },
    {
      nama: "Jasa Instalasi",
      judul: "Jasa Instalasi pada Pesanan (penjualan_jasa)",
      kolomStatusBatal: 3,
      kolom: [
        { label: "id_penjualan", lebar: 13 }, { label: "tanggal", tipe: "tanggal" },
        { label: "status_penjualan", lebar: 16 }, { label: "id_jasa", lebar: 10 },
        { label: "nama_jasa", lebar: 24 }, { label: "status_instalasi", lebar: 17 },
      ],
      baris: transaksi.flatMap((t) =>
        urut(t.penjualan_jasa ?? [], "id_jasa").map((j) => [
          t.id_penjualan, keJamJakarta(t.tanggal), t.status, j.id_jasa,
          j.jasa_instalasi?.nama_jasa ?? null, j.status,
        ]),
      ),
    },
    {
      nama: "Omzet per Cabang",
      judul: "Omzet per Cabang (Q03 · v_penjualan_per_cabang)",
      kolom: [
        { label: "id_cabang", lebar: 10 }, { label: "nama_cabang", lebar: 26 }, { label: "kota", lebar: 14 },
        { label: "jumlah_transaksi", tipe: "angka", lebar: 16, jumlahkan: true }, { label: "total_omzet", tipe: "rupiah", jumlahkan: true },
      ],
      baris: d.perCabang.map((r) => ambil(r, "id_cabang", "nama_cabang", "kota", "jumlah_transaksi", "total_omzet")),
    },
    {
      nama: "Penjualan per Bulan",
      judul: "Penjualan per Bulan (Q05 · v_penjualan_per_bulan)",
      kolom: [
        { label: "bulan", lebar: 10 }, { label: "jumlah_transaksi", tipe: "angka", lebar: 16, jumlahkan: true },
        { label: "total_omzet", tipe: "rupiah", jumlahkan: true },
      ],
      baris: d.perBulan.map((r) => ambil(r, "bulan", "jumlah_transaksi", "total_omzet")),
    },
    {
      nama: "Produk Terlaris",
      judul: "Produk Terlaris (Q04 · v_produk_terlaris)",
      kolom: [
        { label: "id_produk", lebar: 10 }, { label: "nama_produk", lebar: 36 }, { label: "nama_merek", lebar: 12 },
        { label: "total_terjual", tipe: "angka", lebar: 13, jumlahkan: true }, { label: "total_pendapatan", tipe: "rupiah", lebar: 18, jumlahkan: true },
      ],
      baris: d.terlaris.map((r) => ambil(r, "id_produk", "nama_produk", "nama_merek", "total_terjual", "total_pendapatan")),
    },
  ];
}

export type StokRow = { id_cabang: string | null; nama_cabang: string | null; id_produk: string | null; nama_produk: string | null; jumlah: number | null };

/** Tabel produk × cabang. Kolom terakhir = rumus SUM jumlah semua cabang. */
export function matriksStok(stok: StokRow[], cabang: { id_cabang: string }[]): LembarExcel {
  const produk = new Map<string, string>();
  const jumlah = new Map<string, number>();
  for (const s of stok) {
    if (!s.id_produk || !s.id_cabang) continue;
    produk.set(s.id_produk, s.nama_produk ?? "");
    jumlah.set(`${s.id_produk}|${s.id_cabang}`, Number(s.jumlah ?? 0));
  }
  const ids = [...produk.keys()].sort();
  const awal = hurufKolom(2);
  const akhir = hurufKolom(1 + cabang.length);
  return {
    nama: "Matriks Stok",
    judul: "Stok per Produk di Semua Cabang",
    kolom: [
      { label: "id_produk", lebar: 10 }, { label: "nama_produk", lebar: 36 },
      ...cabang.map((c) => ({ label: c.id_cabang, tipe: "angka" as const, lebar: 8, jumlahkan: true })),
      { label: "total_stok", tipe: "angka", lebar: 11, jumlahkan: true },
    ],
    baris: ids.map((id, i) => [
      id, produk.get(id)!,
      ...cabang.map((c) => jumlah.get(`${id}|${c.id_cabang}`) ?? 0),
      { rumus: `SUM(${awal}${barisExcel(i)}:${akhir}${barisExcel(i)})` },
    ]),
  };
}

export function laporanStok(d: { stok: StokRow[]; cabang: { id_cabang: string; nama_cabang: string }[]; menipis: StokRow[] }): LembarExcel[] {
  const kolomStok = [
    { label: "id_cabang", lebar: 10 }, { label: "nama_cabang", lebar: 26 }, { label: "id_produk", lebar: 10 },
    { label: "nama_produk", lebar: 36 }, { label: "jumlah", tipe: "angka" as const, jumlahkan: true },
  ];
  return [
    matriksStok(d.stok, d.cabang),
    {
      nama: "Stok per Cabang",
      judul: "Stok per Cabang (Q02 · v_stok_per_cabang)",
      kolom: kolomStok,
      baris: d.stok.map((s) => [s.id_cabang, s.nama_cabang, s.id_produk, s.nama_produk, s.jumlah]),
    },
    {
      nama: "Stok Menipis",
      judul: "Stok Menipis < 5 unit (Q07 · v_stok_menipis)",
      kolom: kolomStok,
      baris: d.menipis.map((s) => [s.id_cabang, s.nama_cabang, s.id_produk, s.nama_produk, s.jumlah]),
    },
    {
      nama: "Daftar Cabang",
      judul: "Kode Cabang",
      kolom: [{ label: "id_cabang", lebar: 10 }, { label: "nama_cabang", lebar: 30 }],
      baris: d.cabang.map((c) => [c.id_cabang, c.nama_cabang]),
    },
  ];
}

export function laporanPembelian(d: { pembelian: TransaksiPembelian[]; perSupplier: Row[] }): LembarExcel[] {
  const pembelian = urut(d.pembelian, "id_pembelian");
  return [
    {
      nama: "Pembelian",
      judul: "Laporan Pembelian ke Supplier",
      kolom: [
        { label: "id_pembelian", lebar: 13 }, { label: "tanggal", tipe: "tanggal" },
        { label: "id_supplier", lebar: 11 }, { label: "nama_supplier", lebar: 28 },
        { label: "id_cabang", lebar: 10 }, { label: "nama_cabang", lebar: 24 },
        { label: "id_karyawan", lebar: 12 }, { label: "nama_karyawan", lebar: 20 },
        { label: "status", lebar: 10 }, { label: "jumlah_barang", tipe: "angka", lebar: 13, jumlahkan: true },
        { label: "total", tipe: "rupiah", jumlahkan: true },
      ],
      baris: pembelian.map((p) => [
        p.id_pembelian, keJamJakarta(p.tanggal), p.id_supplier, p.supplier?.nama_supplier ?? null,
        p.id_cabang, p.cabang?.nama_cabang ?? null, p.id_karyawan, p.karyawan?.nama_karyawan ?? null, p.status,
        p.detail_pembelian.reduce((s, x) => s + x.jumlah, 0), n(p.total),
      ]),
    },
    {
      nama: "Detail Barang",
      judul: "Laporan Pembelian - Detail Barang (detail_pembelian)",
      kolom: [
        { label: "id_detail_pembelian", lebar: 18 }, { label: "id_pembelian", lebar: 13 }, { label: "tanggal", tipe: "tanggal" },
        { label: "id_produk", lebar: 10 }, { label: "nama_produk", lebar: 36 },
        { label: "jumlah", tipe: "angka", jumlahkan: true }, { label: "harga_satuan", tipe: "rupiah" },
        { label: "subtotal", tipe: "rupiah", jumlahkan: true },
      ],
      baris: pembelian.flatMap((p) =>
        urut(p.detail_pembelian, "id_detail_pembelian").map((x) => [
          x.id_detail_pembelian, p.id_pembelian, keJamJakarta(p.tanggal), x.id_produk, x.produk?.nama_produk ?? null,
          x.jumlah, n(x.harga_satuan), n(x.subtotal) ?? x.jumlah * Number(x.harga_satuan),
        ]),
      ),
    },
    {
      nama: "Per Supplier",
      judul: "Pembelian per Supplier (Q08 · v_pembelian_per_supplier)",
      kolom: [
        { label: "id_supplier", lebar: 11 }, { label: "nama_supplier", lebar: 30 },
        { label: "jumlah_pembelian", tipe: "angka", lebar: 16, jumlahkan: true }, { label: "total_pembelian", tipe: "rupiah", lebar: 18, jumlahkan: true },
      ],
      baris: d.perSupplier.map((r) => ambil(r, "id_supplier", "nama_supplier", "jumlah_pembelian", "total_pembelian")),
    },
  ];
}
