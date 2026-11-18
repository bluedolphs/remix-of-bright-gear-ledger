import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { cn } from "@/lib/utils";
import { TombolEkspor } from "@/components/admin/TombolEkspor";
import { laporanStok } from "@/lib/laporan-excel";

export const Route = createFileRoute("/admin/stok")({
  component: StokAdmin,
});

async function eksporStok() {
  const [s, c, m] = await Promise.all([
    supabase.from("v_stok_per_cabang").select("*"),
    supabase.from("cabang").select("id_cabang, nama_cabang").order("id_cabang"),
    supabase.from("v_stok_menipis").select("*"),
  ]);
  const error = s.error ?? c.error ?? m.error;
  if (error) throw error;
  return laporanStok({ stok: s.data ?? [], cabang: c.data ?? [], menipis: m.data ?? [] });
}

function StokAdmin() {
  const qc = useQueryClient();
  const [cabang, setCabang] = useState("CBG01");
  const [edit, setEdit] = useState<Record<string, number>>({});
  const daftarCabang = useAdminQuery(["cabang"], async () => (await supabase.from("cabang").select("*").order("id_cabang")).data ?? []);
  const stok = useAdminQuery(["v_stok_per_cabang", cabang], async () => {
    const { data, error } = await supabase.from("v_stok_per_cabang").select("*").eq("id_cabang", cabang);
    if (error) throw error;
    return data;
  });

  async function simpan(id_produk: string) {
    const jumlah = edit[id_produk];
    if (jumlah === undefined) return;
    const { error } = await supabase.from("stok").update({ jumlah }).eq("id_cabang", cabang).eq("id_produk", id_produk);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Stok ${id_produk} di ${cabang} = ${jumlah}`);
    setEdit((e) => {
      const n = { ...e };
      delete n[id_produk];
      return n;
    });
    qc.invalidateQueries();
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel stok · PK (id_cabang, id_produk)" title="Stok cabang">
        <TombolEkspor jenis="stok" label="Laporan Stok Semua Cabang" buatLembar={eksporStok} />
      </PageHeader>
      <div className="flex flex-wrap gap-2">
        {(daftarCabang.data ?? []).map((c) => (
          <button
            key={c.id_cabang}
            onClick={() => { setCabang(c.id_cabang); setEdit({}); }}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm",
              cabang === c.id_cabang ? "border-ink bg-ink text-ink-foreground" : "bg-card hover:border-foreground/40",
            )}
          >
            {c.id_cabang} · {c.nama_cabang.replace("Cabang ", "")}
          </button>
        ))}
      </div>
      <DataTable
        rows={stok.data}
        loading={stok.isLoading}
        rowKey={(r) => r.id_produk ?? ""}
        kolom={[
          { key: "id_produk", label: "id_produk", render: (r) => <IdChip id={r.id_produk} /> },
          { key: "nama_produk", label: "nama_produk" },
          { key: "jumlah", label: "jumlah", align: "right", render: (r) => (
            <span className={cn("font-semibold", Number(r.jumlah) < 5 && "text-primary")}>{r.jumlah}</span>
          ) },
          { key: "ubah", label: "ubah stok", render: (r) => (
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={0}
                className="h-8 w-24"
                value={edit[r.id_produk!] ?? r.jumlah ?? 0}
                onChange={(e) => setEdit((x) => ({ ...x, [r.id_produk!]: Math.max(0, Number(e.target.value)) }))}
              />
              {edit[r.id_produk!] !== undefined && <Button size="sm" onClick={() => simpan(r.id_produk!)}>Simpan</Button>}
            </div>
          ) },
        ]}
      />
    </div>
  );
}
