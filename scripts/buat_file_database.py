"""
Membuat file database untuk tugas dari db/prototype_database.sql:
  01_struktur_tabel.sql, 02_data_awal.sql, 03_trigger_dan_fungsi.sql, 04_query_laporan.sql,
  00_database_lengkap.sql (gabungan) dan database_nusa_elektronika.xlsx.
Pemakaian: PGURL=<koneksi postgres kosong> python3 scripts/buat_file_database.py <folder_output>
Script memuat 00_database_lengkap.sql ke database itu, lalu mengisi Excel dari hasilnya.
"""
import io, os, re, subprocess, sys
from pathlib import Path
import pandas as pd
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
PGURL = os.environ["PGURL"]
SRC = (ROOT / "db/prototype_database.sql").read_text().splitlines(keepends=True)

def cari(teks):
    return next(i for i, l in enumerate(SRC) if teks in l)

i_data, i_trig, i_view = cari("-- DATA AWAL") - 1, cari("-- TRIGGER: STOK") - 1, cari("-- QUERY LAPORAN (VIEW)") - 1
i_struk = cari("-- ---------- SEQUENCE")
bagian = {
    "01_struktur_tabel.sql": ("STRUKTUR TABEL (sequence ID, 14 tabel, primary key, foreign key, index)", SRC[i_struk:i_data]),
    "02_data_awal.sql": ("DATA AWAL (jalankan setelah 01_struktur_tabel.sql)", SRC[i_data:i_trig]),
    "03_trigger_dan_fungsi.sql": ("TRIGGER & FUNGSI (stok otomatis, pembatalan, checkout online)", SRC[i_trig:i_view]),
    "04_query_laporan.sql": ("QUERY LAPORAN Q01-Q09 sebagai VIEW (sama persis dengan menu Query Laporan di aplikasi)", SRC[i_view:]),
}
GARIS = "-- " + "=" * 69 + "\n"
def kepala(judul):
    return GARIS + f"-- NUSA ELEKTRONIKA - {judul}\n-- PostgreSQL 15+. Urutan menjalankan: 01 -> 02 -> 03 -> 04 (atau cukup 00_database_lengkap.sql)\n" + GARIS + "\n"

views = re.findall(r"CREATE VIEW public\.(v_\w+) AS", "".join(SRC))
contoh = "\n-- ---------- CARA MENAMPILKAN HASIL QUERY ----------\n" + "".join(f"SELECT * FROM public.{v};\n" for v in views)
for nama, (judul, isi) in bagian.items():
    teks = kepala(judul) + "".join(isi).strip("\n") + "\n"
    if nama.startswith("04"):
        teks += contoh
    (OUT / nama).write_text(teks)
lengkap = kepala("DATABASE LENGKAP (struktur + data + trigger + query)") + "".join(SRC[i_struk:]).strip("\n") + "\n"
(OUT / "00_database_lengkap.sql").write_text(lengkap)

subprocess.run(["psql", PGURL, "-v", "ON_ERROR_STOP=1", "-q", "-f", str(OUT / "00_database_lengkap.sql")], check=True, capture_output=True)

def q(sql):
    # Tanggal ditampilkan dalam jam WIB, sama seperti di prototype.
    r = subprocess.run(["psql", PGURL, "-X", "-q", "--csv", "-c", "SET TIME ZONE 'Asia/Jakarta'", "-c", sql], check=True, capture_output=True, text=True)
    df = pd.read_csv(io.StringIO(r.stdout), dtype=str, keep_default_na=False)
    return df.apply(lambda col: col.str.replace(r"^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\+07$", r"\1", regex=True))

TABEL = {
    "kategori": "Kategori produk (TV, kulkas, AC, ...)", "merek": "Merek / brand produk",
    "supplier": "Pemasok barang", "cabang": "Toko cabang", "produk": "Barang yang dijual",
    "stok": "Jumlah stok setiap produk di setiap cabang", "pelanggan": "Pembeli (toko & online)",
    "jasa_instalasi": "Layanan pemasangan AC, TV, dan mesin cuci",
    "penjualan_jasa": "Jasa instalasi yang dipilih pada pesanan",
    "karyawan": "Karyawan per cabang", "penjualan": "Transaksi penjualan (header)",
    "detail_penjualan": "Barang di setiap penjualan", "pembelian": "Pembelian barang ke supplier (header)",
    "detail_pembelian": "Barang di setiap pembelian",
}
ANGKA = {"integer", "numeric", "bigint", "smallint"}

kolom = q("""SELECT c.table_name, c.ordinal_position, c.column_name, c.data_type, c.character_maximum_length,
  c.numeric_precision, c.numeric_scale, c.is_nullable, COALESCE(c.column_default, c.generation_expression, '') AS bawaan
FROM information_schema.columns c WHERE c.table_schema='public' AND c.table_name IN (%s)
ORDER BY c.table_name, c.ordinal_position""" % ",".join(f"'{t}'" for t in TABEL))
kunci = q("""SELECT tc.table_name, kcu.column_name, tc.constraint_type,
  COALESCE(ccu.table_name || '(' || ccu.column_name || ')', '') AS ref
FROM information_schema.table_constraints tc
JOIN information_schema.key_column_usage kcu ON kcu.constraint_name = tc.constraint_name AND kcu.table_schema = tc.table_schema
LEFT JOIN information_schema.constraint_column_usage ccu ON tc.constraint_type='FOREIGN KEY' AND ccu.constraint_name = tc.constraint_name
WHERE tc.table_schema='public' AND tc.constraint_type IN ('PRIMARY KEY','FOREIGN KEY')""")

# ---------- Excel ----------
F = "Arial"
JUDUL = Font(name=F, size=14, bold=True, color="C8312A")
HEAD = Font(name=F, size=10, bold=True, color="FFFFFF")
ISI = Font(name=F, size=10)
TEBAL = Font(name=F, size=10, bold=True)
FILL = PatternFill("solid", start_color="1B2230")
wb = Workbook(); wb.remove(wb.active)

def lembar(nama, judul, df, sub=None, lebar=None, angka=(), wrap=()):
    ws = wb.create_sheet(nama[:31])
    ws["A1"] = judul; ws["A1"].font = JUDUL
    if sub: ws["A2"] = sub; ws["A2"].font = Font(name=F, size=10, color="555555")
    for j, c in enumerate(df.columns, 1):
        cell = ws.cell(row=4, column=j, value=c); cell.font = HEAD; cell.fill = FILL
    for i, row in enumerate(df.itertuples(index=False), 5):
        for j, v in enumerate(row, 1):
            col = df.columns[j - 1]
            if col in angka and v != "":
                v = float(v); v = int(v) if v.is_integer() else v
            cell = ws.cell(row=i, column=j, value=v if v != "" else None); cell.font = ISI
            if col in angka: cell.number_format = '"Rp"#,##0' if angka[col] == "rp" else "#,##0"
            if col in wrap: cell.alignment = Alignment(wrap_text=True, vertical="top")
    for j, c in enumerate(df.columns, 1):
        w = max([len(str(c))] + [len(str(x)) for x in df.iloc[:, j - 1].tolist()[:300]]) + 2
        ws.column_dimensions[get_column_letter(j)].width = (lebar or {}).get(c, min(w, 48))
    ws.freeze_panes = "A5"
    return ws

def jenis_angka(tabel):
    k = kolom[kolom.table_name == tabel]
    return {r.column_name: ("rp" if r.data_type == "numeric" and r.column_name not in ("jumlah",) else "n")
            for r in k.itertuples() if r.data_type in ANGKA and not r.column_name.startswith("id_")}

# Petunjuk
ws = wb.create_sheet("Petunjuk")
baris = [
    ("Database Nusa Elektronika", JUDUL),
    ("Toko elektronik fiktif (mirip jaringan toko elektronik besar). ID, tabel, dan query di file ini sama dengan prototype aplikasi.", ISI),
    ("", ISI),
    ("File SQL (jalankan di PostgreSQL 15+):", TEBAL),
    ("00_database_lengkap.sql  - semua bagian sekaligus", ISI),
    ("01_struktur_tabel.sql    - sequence ID, 14 tabel, PK, FK, index", ISI),
    ("02_data_awal.sql         - data contoh semua tabel", ISI),
    ("03_trigger_dan_fungsi.sql - stok otomatis berkurang/bertambah, checkout online", ISI),
    ("04_query_laporan.sql     - 9 query laporan (VIEW) + contoh SELECT", ISI),
    ("", ISI),
    ("Isi workbook ini:", TEBAL),
    ("Daftar Tabel, Struktur Kolom, Relasi, satu sheet data per tabel, Query Laporan (teks SQL), dan Hasil Q01-Q09.", ISI),
    ("", ISI),
    ("Format ID:", TEBAL),
]
for r, (t, f) in enumerate(baris, 1):
    ws.cell(row=r, column=1, value=t).font = f
idfmt = [("kategori", "KTG01"), ("merek", "MRK01"), ("supplier", "SUP01"), ("cabang", "CBG01"), ("produk", "PRD001"),
         ("pelanggan", "PLG001"), ("karyawan", "KRY001"), ("penjualan", "PJL0001"), ("detail_penjualan", "DPJ0001"),
         ("pembelian", "PBL0001"), ("detail_pembelian", "DPB0001"), ("stok", "(id_cabang, id_produk)"),
         ("jasa_instalasi", "JSI001"), ("penjualan_jasa", "(id_penjualan, id_jasa)")]
r0 = len(baris) + 1
for c, h in enumerate(["tabel", "contoh ID"], 1):
    x = ws.cell(row=r0, column=c, value=h); x.font = HEAD; x.fill = FILL
for i, (t, e) in enumerate(idfmt, r0 + 1):
    ws.cell(row=i, column=1, value=t).font = ISI; ws.cell(row=i, column=2, value=e).font = ISI
ws.column_dimensions["A"].width = 30; ws.column_dimensions["B"].width = 24

# Daftar tabel (jumlah baris dihitung dengan rumus dari sheet datanya)
pk = kunci[kunci.constraint_type == "PRIMARY KEY"].groupby("table_name").column_name.apply(", ".join)
dt = pd.DataFrame([{"tabel": t, "keterangan": k, "primary_key": pk.get(t, ""), "jumlah_kolom": str((kolom.table_name == t).sum()), "jumlah_baris": ""} for t, k in TABEL.items()])
ws = lembar("Daftar Tabel", "Daftar Tabel", dt, angka={"jumlah_kolom": "n"})
for i, t in enumerate(TABEL, 5):
    ws.cell(row=i, column=5, value=f"=COUNTA('{t}'!A5:A10000)").font = ISI
n = len(TABEL)
ws.cell(row=5 + n, column=1, value="Total").font = TEBAL
ws.cell(row=5 + n, column=5, value=f"=SUM(E5:E{4 + n})").font = TEBAL

# Struktur kolom
def tipe(r):
    if r.data_type == "character varying": return f"VARCHAR({r.character_maximum_length})"
    if r.data_type == "numeric": return f"NUMERIC({r.numeric_precision},{r.numeric_scale})"
    return {"timestamp with time zone": "TIMESTAMPTZ", "text": "TEXT", "integer": "INT", "date": "DATE", "boolean": "BOOLEAN"}.get(r.data_type, r.data_type.upper())
ket = {}
for r in kunci.itertuples():
    ket.setdefault((r.table_name, r.column_name), []).append("PK" if r.constraint_type == "PRIMARY KEY" else f"FK -> {r.ref}")
sk = pd.DataFrame([{"tabel": r.table_name, "kolom": r.column_name, "tipe_data": tipe(r), "boleh_kosong": "YA" if r.is_nullable == "YES" else "TIDAK",
                    "kunci": ", ".join(ket.get((r.table_name, r.column_name), [])), "default / rumus": r.bawaan}
                   for t in TABEL for r in kolom[kolom.table_name == t].itertuples()])
lembar("Struktur Kolom", "Struktur Kolom Setiap Tabel", sk, lebar={"default / rumus": 60})

fk = kunci[kunci.constraint_type == "FOREIGN KEY"]
rel = pd.DataFrame([{"tabel_anak": r.table_name, "kolom": r.column_name, "mengacu_ke": r.ref, "relasi": "banyak ke satu (N:1)"} for r in fk.sort_values(["table_name", "column_name"]).itertuples()])
lembar("Relasi", "Relasi Antar Tabel (Foreign Key)", rel)

for t in TABEL:
    cols = kolom[kolom.table_name == t].column_name.tolist()
    order = "id_cabang, id_produk" if t == "stok" else cols[0]
    df = q(f"SELECT * FROM public.{t} ORDER BY {order}")[cols]
    lembar(t, f"Tabel {t}", df, sub=TABEL[t], angka=jenis_angka(t), lebar={"deskripsi": 50, "alamat": 40})

# Query laporan dari src/lib/laporan.ts (sumber yang sama dengan aplikasi)
lap = (ROOT / "src/lib/laporan.ts").read_text()
qs = re.findall(r'kode: "(Q\d+)",\s*view: "(\w+)",\s*judul: "([^"]+)",\s*penjelasan: "([^"]+)",\s*dipakaiDi: "([^"]+)",\s*sql: `([^`]+)`', lap)
dq = pd.DataFrame([{"kode": k, "view": v, "judul": j, "penjelasan": p, "dipakai_di": d, "sql": s} for k, v, j, p, d, s in qs])
lembar("Query Laporan", "Query Laporan (VIEW) - sama dengan menu Query Laporan di aplikasi", dq,
       lebar={"judul": 30, "penjelasan": 40, "dipakai_di": 28, "sql": 90}, wrap={"sql", "penjelasan"})
for k, v, j, *_ in qs:
    df = q(f"SELECT * FROM public.{v}")
    ang = {c: ("rp" if any(x in c for x in ("harga", "omzet", "total_b", "total_p", "pendapatan")) else "n")
           for c in df.columns if c in ("jumlah", "total_stok", "garansi_bulan", "harga_jual") or c.startswith(("jumlah_", "total_"))}
    if "total_stok" in ang: ang["total_stok"] = "n"
    if "total_terjual" in ang: ang["total_terjual"] = "n"
    lembar(f"Hasil {k}", f"Hasil {k} - {j}", df, sub=f"SELECT * FROM {v};", angka=ang, lebar={"gambar_url": 30})

wb.save(OUT / "database_nusa_elektronika.xlsx")
print("selesai:", sorted(p.name for p in OUT.iterdir()))
