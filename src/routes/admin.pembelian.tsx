import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatRupiah, formatTanggal } from "@/lib/format";

export const Route = createFileRoute("/admin/pembelian")({ component: Page });

function Page() {
  const q = useAdminQuery(["admin-pembelian"], async () => {
    const { data, error } = await supabase
      .from("pembelian")
      .select("*, supplier(nama_supplier), detail_pembelian(id_detail_pembelian, id_produk, jumlah)")
      .order("id_pembelian", { ascending: false });
    if (error) throw error;
    return data;
  });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel pembelian + detail_pembelian" title="Pembelian ke supplier" />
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
    </div>
  );
}
