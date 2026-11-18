/**
 * Mengubah "lembar" laporan menjadi isi file Excel (.xlsx).
 * Bagian ini murni (tanpa browser) supaya bisa dites; unduhExcel() yang menulis file.
 */
export type TipeKolom = "teks" | "angka" | "rupiah" | "tanggal";
export type KolomExcel = { label: string; tipe?: TipeKolom; lebar?: number; jumlahkan?: boolean };
export type NilaiSel = string | number | Date | null | { rumus: string };
export type LembarExcel = {
  nama: string;
  judul: string;
  kolom: KolomExcel[];
  baris: NilaiSel[][];
  /** Index kolom status: baris berstatus "Dibatalkan" tidak ikut dijumlahkan (sama seperti view laporan). */
  kolomStatusBatal?: number;
};

/** Baris 1 judul, 2 keterangan, 3 kosong, 4 nama kolom; data mulai baris 5. */
export const BARIS_HEADER = 4;
const WARNA_JUDUL = "#C8312A";
const WARNA_HEADER = "#1B2230";
const WARNA_TOTAL = "#F3EFE6";
const FORMAT: Record<TipeKolom, string | undefined> = {
  teks: undefined,
  angka: "#,##0",
  rupiah: '"Rp"#,##0',
  tanggal: "dd/mm/yyyy hh:mm",
};
const LEBAR: Record<TipeKolom, number> = { teks: 16, angka: 10, rupiah: 16, tanggal: 18 };

export function hurufKolom(index: number): string {
  let n = index + 1;
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

/** Nomor baris Excel untuk data ke-i (0-based). */
export const barisExcel = (i: number) => BARIS_HEADER + 1 + i;

/** Waktu dari database ditampilkan sebagai jam Jakarta (WIB) di Excel. */
export function keJamJakarta(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  return new Date(new Date(iso).getTime() + 7 * 60 * 60 * 1000);
}

export function rumusTotal(lembar: LembarExcel, kolom: number): string {
  const awal = barisExcel(0);
  const akhir = barisExcel(Math.max(lembar.baris.length - 1, 0));
  const c = hurufKolom(kolom);
  const rentang = `${c}${awal}:${c}${akhir}`;
  if (lembar.kolomStatusBatal !== undefined) {
    const s = hurufKolom(lembar.kolomStatusBatal);
    return `SUMIF(${s}${awal}:${s}${akhir},"<>Dibatalkan",${rentang})`;
  }
  return `SUM(${rentang})`;
}

type Sel = Record<string, unknown> | null;

function sel(nilai: NilaiSel, tipe: TipeKolom): Sel {
  if (nilai === null || nilai === undefined || nilai === "") return null;
  if (typeof nilai === "object" && "rumus" in nilai) return { type: "Formula", value: nilai.rumus, format: FORMAT[tipe] };
  if (nilai instanceof Date) return { type: Date, value: nilai, format: FORMAT.tanggal };
  if (tipe === "angka" || tipe === "rupiah") return { type: Number, value: Number(nilai), format: FORMAT[tipe] };
  return { type: String, value: String(nilai) };
}

export function keSheetData(lembar: LembarExcel, keterangan: string): Sel[][] {
  const n = lembar.kolom.length;
  const span = (value: string, gaya: Record<string, unknown>): Sel[] => [
    { value, columnSpan: n, ...gaya },
    ...Array.from({ length: n - 1 }, () => null),
  ];
  const rows: Sel[][] = [
    span(lembar.judul, { fontWeight: "bold", fontSize: 14, textColor: WARNA_JUDUL }),
    span(keterangan, { textColor: "#555555" }),
    [null],
    lembar.kolom.map((k) => ({
      value: k.label,
      fontWeight: "bold",
      textColor: "#FFFFFF",
      backgroundColor: WARNA_HEADER,
      align: k.tipe === "angka" || k.tipe === "rupiah" ? "right" : "left",
    })),
    ...lembar.baris.map((b) => lembar.kolom.map((k, i) => sel(b[i] ?? null, k.tipe ?? "teks"))),
  ];
  if (lembar.baris.length > 0 && lembar.kolom.some((k) => k.jumlahkan)) {
    rows.push(
      lembar.kolom.map((k, i) => {
        const gaya = { fontWeight: "bold", backgroundColor: WARNA_TOTAL, topBorderStyle: "thin" };
        if (i === 0) return { value: lembar.kolomStatusBatal !== undefined ? "Total (tanpa Dibatalkan)" : "Total", ...gaya };
        if (!k.jumlahkan) return { value: "", ...gaya };
        return { type: "Formula", value: rumusTotal(lembar, i), format: FORMAT[k.tipe ?? "angka"], ...gaya };
      }),
    );
  }
  return rows;
}

export function namaFileLaporan(jenis: string, tanggal = new Date()): string {
  const d = keJamJakarta(tanggal.toISOString())!.toISOString().slice(0, 10);
  return `laporan-${jenis}-nusa-elektronika-${d}.xlsx`;
}

export async function buatFileExcel(lembar: LembarExcel[], keterangan: string): Promise<Blob> {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const sheets = lembar.map((l) => ({
    data: keSheetData(l, keterangan),
    sheet: l.nama.slice(0, 31),
    columns: l.kolom.map((k) => ({ width: Math.max(k.lebar ?? LEBAR[k.tipe ?? "teks"], k.label.length + 3) })),
    stickyRowsCount: BARIS_HEADER,
  }));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return writeExcelFile(sheets as any, { fontFamily: "Arial", fontSize: 10 }).toBlob();
}
