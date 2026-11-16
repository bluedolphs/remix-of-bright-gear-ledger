import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/admin/karyawan")({ component: Page });

function Page() {
  const q = useAdminQuery(["v_kinerja_karyawan"], async () => {
    const { data, error } = await supabase.from("v_kinerja_karyawan").select("*");
    if (error) throw error;
    return data;
  });
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="View v_kinerja_karyawan" title="Karyawan" />
      <DataTable
        rows={q.data}
        loading={q.isLoading}
        rowKey={(r) => r.id_karyawan ?? ""}
        kolom={[
          { key: "id_karyawan", label: "id_karyawan", render: (r) => <IdChip id={r.id_karyawan} /> },
          { key: "nama_karyawan", label: "nama_karyawan" },
          { key: "jabatan", label: "jabatan" },
          { key: "nama_cabang", label: "nama_cabang" },
          { key: "jumlah_transaksi", label: "jumlah_transaksi", align: "right" },
          { key: "total_penjualan", label: "total_penjualan", align: "right", render: (r) => formatRupiah(r.total_penjualan) },
        ]}
      />
    </div>
  );
}
