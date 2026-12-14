import { PGlite } from "@electric-sql/pglite";
import { readFileSync, writeFileSync } from "node:fs";
const db = new PGlite();
await db.exec(readFileSync("/dev-server/db/prototype_database.sql", "utf8"));
const tabel = ["kategori","merek","supplier","cabang","produk","jasa_instalasi","stok","pelanggan","karyawan","penjualan","detail_penjualan","penjualan_jasa","pembelian","detail_pembelian"];
const out: any = { tabel: {}, kolom: {}, fk: [], pk: {} };
for (const t of tabel) {
  out.kolom[t] = (await db.query(`SELECT column_name, data_type, character_maximum_length, numeric_precision, numeric_scale, is_nullable, column_default, is_generated
    FROM information_schema.columns WHERE table_schema='public' AND table_name=$1 ORDER BY ordinal_position`, [t])).rows;
  const order = t === "stok" ? "id_cabang, id_produk" : out.kolom[t][0].column_name;
  out.tabel[t] = (await db.query(`SELECT * FROM public.${t} ORDER BY ${order}`)).rows;
}
out.pkfk = (await db.query(`SELECT tc.table_name, kcu.column_name, tc.constraint_type, tc.constraint_name, ccu.table_name AS ref_table, ccu.column_name AS ref_col, kcu.ordinal_position
 FROM information_schema.table_constraints tc JOIN information_schema.key_column_usage kcu ON kcu.constraint_name=tc.constraint_name
 LEFT JOIN information_schema.constraint_column_usage ccu ON tc.constraint_type='FOREIGN KEY' AND ccu.constraint_name=tc.constraint_name
 WHERE tc.table_schema='public' AND tc.constraint_type IN ('PRIMARY KEY','FOREIGN KEY') ORDER BY tc.table_name, kcu.ordinal_position`)).rows;
out.views = {};
for (const v of ["v_katalog_produk","v_stok_per_cabang","v_penjualan_per_cabang","v_produk_terlaris","v_penjualan_per_bulan","v_pelanggan_teratas","v_stok_menipis","v_pembelian_per_supplier","v_kinerja_karyawan"])
  out.views[v] = (await db.query(`SELECT * FROM public.${v}`)).rows;
writeFileSync("/tmp/accdb/data.json", JSON.stringify(out, (k, v) => v instanceof Date ? v.toISOString() : v));
console.log(Object.fromEntries(tabel.map((t) => [t, out.tabel[t].length])));
