import { describe, expect, it } from "vitest";
import { keSheetData, namaFileLaporan } from "@/lib/ekspor-excel";
import { laporanPembelian, laporanPenjualan, matriksStok, type TransaksiPenjualan } from "@/lib/laporan-excel";

const jual = (id: string, status: string, total: number): TransaksiPenjualan => ({
  id_penjualan: id, tanggal: "2026-10-01T03:00:00Z", id_pelanggan: "PLG001", pelanggan: { nama_pelanggan: "A" },
  id_cabang: "CBG01", cabang: { nama_cabang: "Cabang X" }, id_karyawan: null, karyawan: null, kanal: "Toko",
  metode_pembayaran: "Tunai", status, total,
  detail_penjualan: [{ id_detail_penjualan: "DPJ0001", id_produk: "PRD001", jumlah: 2, harga_satuan: total / 2, subtotal: total, produk: { nama_produk: "TV" } }],
});

describe("Ekspor Excel laporan", () => {
  it("total penjualan tidak menghitung transaksi Dibatalkan (sama seperti view laporan)", () => {
    const [transaksi] = laporanPenjualan({ transaksi: [jual("PJL0002", "Dibatalkan", 500), jual("PJL0001", "Selesai", 1000)], perCabang: [], perBulan: [], terlaris: [] });
    const rows = keSheetData(transaksi!, "x");
    const totalRow = rows[rows.length - 1]!;
    expect(totalRow[0]).toMatchObject({ value: "Total (tanpa Dibatalkan)" });
    expect(totalRow[12]).toMatchObject({ type: "Formula", value: 'SUMIF(K5:K6,"<>Dibatalkan",M5:M6)' });
    // transaksi diurutkan menurut ID
    expect(rows[4]![0]).toMatchObject({ value: "PJL0001" });
  });

  it("jasa instalasi diekspor terpisah tanpa mengubah total barang", () => {
    const transaksi = jual("PJL0001", "Diproses", 1000);
    transaksi.penjualan_jasa = [{ id_jasa: "JSI002", status: "Dipesan", jasa_instalasi: { nama_jasa: "Instalasi TV" } }];
    const sheets = laporanPenjualan({ transaksi: [transaksi], perCabang: [], perBulan: [], terlaris: [] });
    const jasa = sheets.find((s) => s.nama === "Jasa Instalasi");
    expect(jasa?.baris).toEqual([["PJL0001", new Date("2026-10-01T10:00:00.000Z"), "Diproses", "JSI002", "Instalasi TV", "Dipesan"]]);
    expect(sheets[0]?.baris[0]?.[12]).toBe(1000);
  });

  it("matriks stok: cabang tanpa data = 0 dan total stok = SUM semua cabang", () => {
    const m = matriksStok(
      [
        { id_cabang: "CBG01", nama_cabang: "A", id_produk: "PRD002", nama_produk: "Kulkas", jumlah: 7 },
        { id_cabang: "CBG02", nama_cabang: "B", id_produk: "PRD001", nama_produk: "TV", jumlah: 3 },
        { id_cabang: "CBG01", nama_cabang: "A", id_produk: "PRD001", nama_produk: "TV", jumlah: 4 },
      ],
      [{ id_cabang: "CBG01" }, { id_cabang: "CBG02" }],
    );
    expect(m.baris).toEqual([
      ["PRD001", "TV", 4, 3, { rumus: "SUM(C5:D5)" }],
      ["PRD002", "Kulkas", 7, 0, { rumus: "SUM(C6:D6)" }],
    ]);
  });

  it("total pembelian menjumlahkan semua pembelian", () => {
    const [p] = laporanPembelian({
      pembelian: [{ id_pembelian: "PBL0001", tanggal: "2026-08-20T02:00:00Z", id_supplier: "SUP01", supplier: null, id_cabang: "CBG01", cabang: null, id_karyawan: null, karyawan: null, status: "Diterima", total: 10, detail_pembelian: [] }],
      perSupplier: [],
    });
    const rows = keSheetData(p!, "x");
    expect(rows[rows.length - 1]![10]).toMatchObject({ type: "Formula", value: "SUM(K5:K5)" });
  });

  it("nama file memakai tanggal WIB", () => {
    expect(namaFileLaporan("stok", new Date("2026-11-18T20:00:00Z"))).toBe("laporan-stok-nusa-elektronika-2026-11-19.xlsx");
  });
});
