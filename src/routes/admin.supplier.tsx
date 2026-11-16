import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/admin/supplier")({ component: Page });

function Page() {
  const q = useAdminQuery(["v_pembelian_per_supplier"], async () => {
    const { data, error } = await supabase.from("v_pembelian_per_supplier").select("*");
    if (error) throw error;
    return data;
  });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="View v_pembelian_per_supplier" title="Supplier" />
      <DataTable
        rows={q.data}
        loading={q.isLoading}
        rowKey={(r) => r.id_supplier ?? ""}
        kolom={[
          { key: "id_supplier", label: "id_supplier", render: (r) => <IdChip id={r.id_supplier} /> },
          { key: "nama_supplier", label: "nama_supplier" },
          { key: "jumlah_pembelian", label: "jumlah_pembelian", align: "right" },
          { key: "total_pembelian", label: "total_pembelian", align: "right", render: (r) => formatRupiah(r.total_pembelian) },
        ]}
      />
    </div>
  );
}
