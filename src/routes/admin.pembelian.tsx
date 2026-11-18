import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { TombolEkspor } from "@/components/admin/TombolEkspor";
import { laporanPembelian, type TransaksiPembelian } from "@/lib/laporan-excel";

export const Route = createFileRoute("/admin/pembelian")({ component: Page });

type Item = { id_produk: string; jumlah: number };
type Form = { id_supplier: string; id_cabang: string; id_karyawan: string; items: Item[] };

const KOSONG: Form = { id_supplier: "SUP01", id_cabang: "CBG01", id_karyawan: "", items: [{ id_produk: "PRD001", jumlah: 1 }] };

async function eksporPembelian() {
  const [p, s] = await Promise.all([
    supabase
      .from("pembelian")
      .select("*, supplier(nama_supplier), cabang(nama_cabang), karyawan(nama_karyawan), detail_pembelian(id_detail_pembelian, id_produk, jumlah, harga_satuan, subtotal, produk(nama_produk))")
      .order("id_pembelian"),
    supabase.from("v_pembelian_per_supplier").select("*"),
  ]);
  const error = p.error ?? s.error;
  if (error) throw error;
  return laporanPembelian({ pembelian: (p.data ?? []) as TransaksiPembelian[], perSupplier: s.data ?? [] });
}

function Page() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const q = useAdminQuery(["admin-pembelian"], async () => {
    const { data, error } = await supabase
      .from("pembelian")
      .select("*, supplier(nama_supplier), detail_pembelian(id_detail_pembelian, id_produk, jumlah)")
      .order("id_pembelian", { ascending: false });
    if (error) throw error;
    return data;
  });
  const supplier = useAdminQuery(["supplier"], async () => (await supabase.from("supplier").select("id_supplier, nama_supplier").order("id_supplier")).data ?? []);
  const cabang = useAdminQuery(["cabang"], async () => (await supabase.from("cabang").select("*").order("id_cabang")).data ?? []);
  const karyawan = useAdminQuery(["karyawan-list"], async () => (await supabase.from("karyawan").select("id_karyawan, nama_karyawan, id_cabang").order("id_karyawan")).data ?? []);
  const produk = useAdminQuery(["produk-list"], async () => (await supabase.from("produk").select("id_produk, nama_produk, harga_beli").order("id_produk")).data ?? []);

  const hargaBeli = new Map((produk.data ?? []).map((p) => [p.id_produk, Number(p.harga_beli)]));
  const total = (form?.items ?? []).reduce((s, i) => s + (hargaBeli.get(i.id_produk) ?? 0) * i.jumlah, 0);

  const setItem = (idx: number, patch: Partial<Item>) =>
    setForm((f) => (f ? { ...f, items: f.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) } : f));

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setMenyimpan(true);
    const { data, error } = await supabase.rpc("buat_pembelian", {
      p_id_supplier: form.id_supplier,
      p_id_cabang: form.id_cabang,
      p_id_karyawan: form.id_karyawan,
      p_items: form.items.map((i) => ({ id_produk: i.id_produk, jumlah: Number(i.jumlah) })),
    });
    setMenyimpan(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Pembelian ${data} tersimpan, stok cabang ${form.id_cabang} bertambah`);
    setForm(null);
    qc.invalidateQueries();
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel pembelian + detail_pembelian" title="Pembelian ke supplier">
        <div className="flex flex-wrap gap-2">
          <TombolEkspor jenis="pembelian" label="Laporan Pembelian" buatLembar={eksporPembelian} />
          <Button onClick={() => setForm(KOSONG)}><Plus /> Pembelian baru</Button>
        </div>
      </PageHeader>
      <DataTable
        rows={q.data}
        loading={q.isLoading}
        rowKey={(r) => r.id_pembelian}
        kolom={[
          { key: "id_pembelian", label: "id_pembelian", render: (r) => <IdChip id={r.id_pembelian} /> },
          { key: "tanggal", label: "tanggal", render: (r) => formatTanggal(r.tanggal) },
          { key: "supplier", label: "id_supplier", render: (r) => <span className="flex items-center gap-1.5"><IdChip id={r.id_supplier} />{r.supplier?.nama_supplier}</span> },
          { key: "id_cabang", label: "id_cabang", render: (r) => <IdChip id={r.id_cabang} /> },
          { key: "detail", label: "detail", render: (r) => (
            <span className="flex flex-wrap gap-1">{r.detail_pembelian.map((d) => <IdChip key={d.id_detail_pembelian} id={`${d.id_produk}×${d.jumlah}`} />)}</span>
          ) },
          { key: "total", label: "total", align: "right", render: (r) => formatRupiah(r.total) },
          { key: "status", label: "status" },
        ]}
      />

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>Pembelian baru (ID dibuat otomatis)</DialogTitle>
          </DialogHeader>
          {form && (
            <form onSubmit={simpan} className="grid gap-3">
              <div className="space-y-1.5">
                <Label>id_supplier</Label>
                <Select value={form.id_supplier} onValueChange={(v) => setForm({ ...form, id_supplier: v })}>
                  <SelectTrigger aria-label="Supplier"><SelectValue /></SelectTrigger>
                  <SelectContent>{(supplier.data ?? []).map((s) => <SelectItem key={s.id_supplier} value={s.id_supplier}>{s.id_supplier} · {s.nama_supplier}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>id_cabang</Label>
                  <Select value={form.id_cabang} onValueChange={(v) => setForm({ ...form, id_cabang: v, id_karyawan: "" })}>
                    <SelectTrigger aria-label="Cabang"><SelectValue /></SelectTrigger>
                    <SelectContent>{(cabang.data ?? []).map((c) => <SelectItem key={c.id_cabang} value={c.id_cabang}>{c.id_cabang} · {c.nama_cabang}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>id_karyawan</Label>
                  <Select value={form.id_karyawan || "-"} onValueChange={(v) => setForm({ ...form, id_karyawan: v === "-" ? "" : v })}>
                    <SelectTrigger aria-label="Karyawan"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-">Tidak diisi</SelectItem>
                      {(karyawan.data ?? []).filter((k) => k.id_cabang === form.id_cabang).map((k) => (
                        <SelectItem key={k.id_karyawan} value={k.id_karyawan}>{k.id_karyawan} · {k.nama_karyawan}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Barang (detail_pembelian, harga_satuan = harga_beli produk)</Label>
                {form.items.map((it, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Select value={it.id_produk} onValueChange={(v) => setItem(idx, { id_produk: v })}>
                      <SelectTrigger className="flex-1" aria-label={`Produk ${idx + 1}`}><SelectValue /></SelectTrigger>
                      <SelectContent>{(produk.data ?? []).map((p) => <SelectItem key={p.id_produk} value={p.id_produk}>{p.id_produk} · {p.nama_produk}</SelectItem>)}</SelectContent>
                    </Select>
                    <Input type="number" min={1} max={500} required className="w-20" aria-label={`Jumlah ${idx + 1}`} value={it.jumlah} onChange={(e) => setItem(idx, { jumlah: Number(e.target.value) })} />
                    <Button type="button" variant="ghost" size="icon" aria-label="Hapus baris" disabled={form.items.length === 1}
                      onClick={() => setForm({ ...form, items: form.items.filter((_, i) => i !== idx) })}><Trash2 /></Button>
                  </div>
                ))}
                <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, items: [...form.items, { id_produk: "PRD001", jumlah: 1 }] })}>
                  <Plus /> Tambah barang
                </Button>
              </div>
              <div className="flex items-center justify-between border-t pt-3 text-sm">
                <span className="text-muted-foreground">Perkiraan total</span>
                <span className="font-bold">{formatRupiah(total)}</span>
              </div>
              <Button type="submit" disabled={menyimpan}>{menyimpan ? "Menyimpan..." : "Simpan pembelian"}</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
