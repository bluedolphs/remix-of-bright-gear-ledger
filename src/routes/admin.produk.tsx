import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/admin/produk")({
  component: ProdukAdmin,
});

type Produk = Tables<"produk">;
type Form = Omit<Produk, "id_produk" | "gambar_url"> & { id_produk?: string };

const KOSONG: Form = {
  nama_produk: "", model: "", id_kategori: "KTG01", id_merek: "MRK01", harga_beli: 0, harga_jual: 0,
  garansi_bulan: 12, deskripsi: "", status: "Aktif",
};

function ProdukAdmin() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Form | null>(null);
  const produk = useAdminQuery(["admin-produk"], async () => {
    const { data, error } = await supabase.from("produk").select("*, kategori(nama_kategori), merek(nama_merek)").order("id_produk");
    if (error) throw error;
    return data;
  });
  const kategori = useAdminQuery(["kategori"], async () => (await supabase.from("kategori").select("*").order("id_kategori")).data ?? []);
  const merek = useAdminQuery(["merek"], async () => (await supabase.from("merek").select("*").order("id_merek")).data ?? []);

  async function simpan(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    const { id_produk, ...rest } = form;
    const payload = { ...rest, harga_beli: Number(rest.harga_beli), harga_jual: Number(rest.harga_jual), garansi_bulan: Number(rest.garansi_bulan) };
    const res = id_produk
      ? await supabase.from("produk").update(payload).eq("id_produk", id_produk).select("id_produk").single()
      : await supabase
          .from("produk")
          .insert({ ...payload, gambar_url: `/images/kategori/${payload.id_kategori.toLowerCase()}.jpg` })
          .select("id_produk")
          .single();
    if (res.error) {
      toast.error(res.error.message);
      return;
    }
    toast.success(`Produk ${res.data.id_produk} tersimpan`);
    setForm(null);
    qc.invalidateQueries();
  }

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel produk" title="Produk">
        <Button onClick={() => setForm(KOSONG)}><Plus /> Produk baru</Button>
      </PageHeader>
      <DataTable
        rows={produk.data}
        loading={produk.isLoading}
        rowKey={(r) => r.id_produk}
        kolom={[
          { key: "id_produk", label: "id_produk", render: (r) => <IdChip id={r.id_produk} /> },
          { key: "nama_produk", label: "nama_produk", render: (r) => <span className="font-medium">{r.nama_produk}</span> },
          { key: "model", label: "model", render: (r) => <span className="font-mono text-xs">{r.model}</span> },
          { key: "kategori", label: "id_kategori", render: (r) => <span className="flex items-center gap-1.5"><IdChip id={r.id_kategori} />{r.kategori?.nama_kategori}</span> },
          { key: "merek", label: "id_merek", render: (r) => <span className="flex items-center gap-1.5"><IdChip id={r.id_merek} />{r.merek?.nama_merek}</span> },
          { key: "harga_beli", label: "harga_beli", align: "right", render: (r) => formatRupiah(r.harga_beli) },
          { key: "harga_jual", label: "harga_jual", align: "right", render: (r) => <span className="font-semibold">{formatRupiah(r.harga_jual)}</span> },
          { key: "status", label: "status" },
          { key: "aksi", label: "", render: (r) => (
            <Button variant="ghost" size="icon" aria-label={`Ubah ${r.id_produk}`} onClick={() => setForm({ ...r })}><Pencil /></Button>
          ) },
        ]}
      />

      <Dialog open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{form?.id_produk ? `Ubah ${form.id_produk}` : "Produk baru (ID dibuat otomatis)"}</DialogTitle>
          </DialogHeader>
          {form && (
            <form onSubmit={simpan} className="grid gap-3">
              <div className="space-y-1.5"><Label>nama_produk</Label><Input required value={form.nama_produk} onChange={(e) => set("nama_produk", e.target.value)} /></div>
              <div className="space-y-1.5"><Label>model</Label><Input value={form.model ?? ""} onChange={(e) => set("model", e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>id_kategori</Label>
                  <Select value={form.id_kategori} onValueChange={(v) => set("id_kategori", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{(kategori.data ?? []).map((k) => <SelectItem key={k.id_kategori} value={k.id_kategori}>{k.id_kategori} · {k.nama_kategori}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>id_merek</Label>
                  <Select value={form.id_merek} onValueChange={(v) => set("id_merek", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{(merek.data ?? []).map((m) => <SelectItem key={m.id_merek} value={m.id_merek}>{m.id_merek} · {m.nama_merek}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5"><Label>harga_beli</Label><Input type="number" min={0} required value={form.harga_beli} onChange={(e) => set("harga_beli", Number(e.target.value))} /></div>
                <div className="space-y-1.5"><Label>harga_jual</Label><Input type="number" min={0} required value={form.harga_jual} onChange={(e) => set("harga_jual", Number(e.target.value))} /></div>
                <div className="space-y-1.5"><Label>garansi_bulan</Label><Input type="number" min={0} required value={form.garansi_bulan} onChange={(e) => set("garansi_bulan", Number(e.target.value))} /></div>
              </div>
              <div className="space-y-1.5"><Label>deskripsi</Label><Textarea value={form.deskripsi ?? ""} onChange={(e) => set("deskripsi", e.target.value)} /></div>
              <div className="space-y-1.5">
                <Label>status</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="Aktif">Aktif</SelectItem><SelectItem value="Nonaktif">Nonaktif</SelectItem></SelectContent>
                </Select>
              </div>
              <Button type="submit" className="mt-2">Simpan</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
