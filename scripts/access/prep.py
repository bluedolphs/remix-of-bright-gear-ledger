import json, datetime
d = json.load(open("data.json"))
ORDER = ["kategori","merek","supplier","cabang","produk","jasa_instalasi","stok","pelanggan","karyawan","penjualan","detail_penjualan","penjualan_jasa","pembelian","detail_pembelian"]
IDFMT = {"id_kategori":"KTG01","id_merek":"MRK01","id_supplier":"SUP01","id_cabang":"CBG01","id_produk":"PRD001","id_pelanggan":"PLG001",
         "id_karyawan":"KRY001","id_penjualan":"PJL0001","id_detail_penjualan":"DPJ0001","id_pembelian":"PBL0001","id_detail_pembelian":"DPB0001"}
RULE = {
 ("produk","status"): ('In ("Aktif","Nonaktif")', "Status hanya Aktif atau Nonaktif"),
 ("produk","harga_beli"): (">=0","Harga tidak boleh negatif"), ("produk","harga_jual"): (">=0","Harga tidak boleh negatif"),
 ("stok","jumlah"): (">=0","Stok tidak boleh negatif"), ("karyawan","gaji"): (">=0","Gaji tidak boleh negatif"),
 ("penjualan","kanal"): ('In ("Toko","Online")',"Kanal hanya Toko atau Online"),
 ("penjualan","metode_pembayaran"): ('In ("Tunai","Debit","Kartu Kredit","Transfer Bank","QRIS")',"Metode pembayaran tidak dikenal"),
 ("penjualan","status"): ('In ("Diproses","Selesai","Dibatalkan")',"Status hanya Diproses, Selesai, atau Dibatalkan"),
 ("pembelian","status"): ('In ("Dipesan","Diterima")',"Status hanya Dipesan atau Diterima"),
 ("detail_penjualan","jumlah"): (">0","Jumlah minimal 1"), ("detail_pembelian","jumlah"): (">0","Jumlah minimal 1"),
 ("detail_penjualan","harga_satuan"): (">=0","Harga tidak boleh negatif"), ("detail_pembelian","harga_satuan"): (">=0","Harga tidak boleh negatif"),
}
DEFAULT = {("produk","status"):'"Aktif"',("produk","garansi_bulan"):"12",("stok","jumlah"):"0",("pelanggan","tanggal_daftar"):"Date()",
 ("penjualan","tanggal"):"Now()",("penjualan","kanal"):'"Toko"',("penjualan","status"):'"Selesai"',("penjualan","total"):"0",
 ("pembelian","tanggal"):"Now()",("pembelian","status"):'"Diterima"',("pembelian","total"):"0"}
UNIQUE = {("kategori","nama_kategori"),("merek","nama_merek"),("pelanggan","no_hp")}
pk = {}; fk = {}
for r in d["pkfk"]:
    if r["constraint_type"]=="PRIMARY KEY": pk.setdefault(r["table_name"],[]).append(r["column_name"])
    else: fk[(r["table_name"],r["column_name"])] = (r["ref_table"], r["ref_col"])
pk["stok"] = ["id_cabang","id_produk"]
def tipe(c):
    t=c["data_type"]
    if t=="text": return "TEXT"
    if t=="integer": return "LONG"
    if t=="numeric": return "MONEY"
    if t in ("date","timestamp with time zone"): return "SHORT_DATE_TIME"
    raise Exception(t)
def panjang(t,c):
    if c.startswith("id_"): return 10
    if c in ("status","kanal","metode_pembayaran","no_hp","telepon"): return 20
    return 255
spec=[]
for t in ORDER:
    for c in d["kolom"][t]:
        n=c["column_name"]; ty=tipe(c)
        desc=[]
        if n in pk[t]: desc.append("Primary key" + (f" (format {IDFMT[n]})" if n in IDFMT and len(pk[t])==1 else ""))
        if (t,n) in fk: desc.append(f"Foreign key -> {fk[(t,n)][0]}.{fk[(t,n)][1]}")
        if n=="subtotal": desc.append("= jumlah x harga_satuan")
        if n=="total" and t in ("penjualan","pembelian"): desc.append(f"Jumlah subtotal dari detail_{t}")
        if n=="tanggal": desc.append("Waktu WIB")
        if (t,n) in UNIQUE: desc.append("Tidak boleh kembar")
        rule=RULE.get((t,n),("",""))
        spec.append([t,n,ty,str(panjang(t,n) if ty=="TEXT" else 0),"1" if c["is_nullable"]=="NO" else "0",
                     DEFAULT.get((t,n),""),rule[0],rule[1],"; ".join(desc),"1" if (t,n) in UNIQUE else "0"])
open("spec.tsv","w").write("\n".join("\t".join(r) for r in spec)+"\n")
open("pk.tsv","w").write("\n".join(f"{t}\t{','.join(pk[t])}" for t in ORDER)+"\n")
open("rel.tsv","w").write("\n".join(f"{v[0]}\t{v[1]}\t{k[0]}\t{k[1]}" for k,v in sorted(fk.items(), key=lambda x:(ORDER.index(x[0][0]),x[0][1])))+"\n")
def wib(iso):
    dt=datetime.datetime.fromisoformat(iso.replace("Z","+00:00"))+datetime.timedelta(hours=7)
    return dt.strftime("%Y-%m-%dT%H:%M:%S")
for t in ORDER:
    cols=[c["column_name"] for c in d["kolom"][t]]; types={c["column_name"]:c["data_type"] for c in d["kolom"][t]}
    lines=["\t".join(cols)]
    for r in d["tabel"][t]:
        vals=[]
        for c in cols:
            v=r[c]
            if v is None: vals.append("\\N")
            elif types[c]=="timestamp with time zone": vals.append(wib(v))
            elif types[c]=="date": vals.append(str(v)[:10]+"T00:00:00")
            else: vals.append(str(v).replace("\t"," ").replace("\n"," "))
        lines.append("\t".join(vals))
    open(f"data/{t}.tsv","w").write("\n".join(lines)+"\n")
print(len(spec),"kolom;", open("rel.tsv").read().count("\n"),"relasi")
print(d["tabel"]["pelanggan"][0]["tanggal_daftar"])
