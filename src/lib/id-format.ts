/**
 * ID format for every table. Must stay identical to the DEFAULT expressions and
 * seed data in db/prototype_database.sql.
 */
export const ID_FORMAT = {
  kategori: { prefix: "KTG", digits: 2, contoh: "KTG01" },
  merek: { prefix: "MRK", digits: 2, contoh: "MRK01" },
  supplier: { prefix: "SUP", digits: 2, contoh: "SUP01" },
  cabang: { prefix: "CBG", digits: 2, contoh: "CBG01" },
  produk: { prefix: "PRD", digits: 3, contoh: "PRD001" },
  jasa_instalasi: { prefix: "JSI", digits: 3, contoh: "JSI001" },
  pelanggan: { prefix: "PLG", digits: 3, contoh: "PLG001" },
  karyawan: { prefix: "KRY", digits: 3, contoh: "KRY001" },
  penjualan: { prefix: "PJL", digits: 4, contoh: "PJL0001" },
  detail_penjualan: { prefix: "DPJ", digits: 4, contoh: "DPJ0001" },
  pembelian: { prefix: "PBL", digits: 4, contoh: "PBL0001" },
  detail_pembelian: { prefix: "DPB", digits: 4, contoh: "DPB0001" },
} as const;

export type NamaTabel = keyof typeof ID_FORMAT;

export function buatId(tabel: NamaTabel, nomor: number): string {
  const f = ID_FORMAT[tabel];
  return f.prefix + String(nomor).padStart(f.digits, "0");
}

export function idValid(tabel: NamaTabel, id: string): boolean {
  const f = ID_FORMAT[tabel];
  return new RegExp(`^${f.prefix}\\d{${f.digits},}$`).test(id);
}
