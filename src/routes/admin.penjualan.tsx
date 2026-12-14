import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { TombolEkspor } from "@/components/admin/TombolEkspor";
import { laporanPenjualan, type TransaksiPenjualan } from "@/lib/laporan-excel";
import { formatRupiah, formatTanggal } from "@/lib/format";

export const Route = createFileRoute("/admin/penjualan")({ component: Page });

async function eksporPenjualan() {
  const [t, c, b, p] = await Promise.all([
    supabase
      .from("penjualan")
      .select("*, pelanggan(nama_pelanggan), cabang(nama_cabang), karyawan(nama_karyawan), detail_penjualan(id_detail_penjualan, id_produk, jumlah, harga_satuan, subtotal, produk(nama_produk)), penjualan_jasa(id_jasa, status, jasa_instalasi(nama_jasa))")
      .order("id_penjualan"),
    supabase.from("v_penjualan_per_cabang").select("*"),
    supabase.from("v_penjualan_per_bulan").select("*"),
    supabase.from("v_produk_terlaris").select("*"),
  ]);
  const error = t.error ?? c.error ?? b.error ?? p.error;
  if (error) throw error;
  return laporanPenjualan({
    transaksi: (t.data ?? []) as TransaksiPenjualan[],
    perCabang: c.data ?? [],
    perBulan: b.data ?? [],
    terlaris: p.data ?? [],
  });
}

function Page() {
  const qc = useQueryClient();
  const q = useAdminQuery(["admin-penjualan"], async () => {
    const { data, error } = await supabase
      .from("penjualan")
      .select("*, pelanggan(nama_pelanggan), detail_penjualan(id_detail_penjualan, id_produk, jumlah), penjualan_jasa(id_jasa, status, jasa_instalasi(nama_jasa))")
      .order("id_penjualan", { ascending: false });
    if (error) throw error;
    return data;
  });

  async function ubahStatus(id: string, status: string) {
    const { error } = await supabase.from("penjualan").update({ status }).eq("id_penjualan", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${id} → ${status}`);
    qc.invalidateQueries();
  }

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel penjualan + detail_penjualan" title="Penjualan">
        <TombolEkspor jenis="penjualan" label="Laporan Penjualan" buatLembar={eksporPenjualan} />
      </PageHeader>
      <DataTable
        rows={q.data}
        loading={q.isLoading}
        rowKey={(r) => r.id_penjualan}
        kolom={[
          { key: "id_penjualan", label: "id_penjualan", render: (r) => <IdChip id={r.id_penjualan} /> },
          { key: "tanggal", label: "tanggal", render: (r) => formatTanggal(r.tanggal, true) },
          { key: "pelanggan", label: "id_pelanggan", render: (r) => <span className="flex items-center gap-1.5"><IdChip id={r.id_pelanggan} />{r.pelanggan?.nama_pelanggan}</span> },
          { key: "id_cabang", label: "id_cabang", render: (r) => <IdChip id={r.id_cabang} /> },
          { key: "kanal", label: "kanal" },
          { key: "detail", label: "detail", render: (r) => (
            <span className="flex flex-wrap gap-1">{r.detail_penjualan.map((d) => <IdChip key={d.id_detail_penjualan} id={`${d.id_produk}×${d.jumlah}`} />)}</span>
          ) },
          { key: "jasa", label: "jasa_instalasi", render: (r) => (
            <span className="flex flex-wrap gap-1">
              {r.penjualan_jasa.length > 0
                ? r.penjualan_jasa.map((j) => <IdChip key={j.id_jasa} id={`${j.id_jasa} · ${j.jasa_instalasi?.nama_jasa ?? "Instalasi"}`} />)
                : "—"}
            </span>
          ) },
          { key: "total", label: "total", align: "right", render: (r) => formatRupiah(r.total) },
          { key: "status", label: "status", render: (r) => (
            <Select value={r.status} onValueChange={(v) => ubahStatus(r.id_penjualan, v)}>
              <SelectTrigger className="h-8 w-32"><SelectValue /></SelectTrigger>
              <SelectContent>
                {["Diproses", "Selesai", "Dibatalkan"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          ) },
        ]}
      />
    </div>
  );
}
