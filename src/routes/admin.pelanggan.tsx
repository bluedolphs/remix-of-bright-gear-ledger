import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/PageHeader";
import { DataTable } from "@/components/admin/DataTable";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/admin/pelanggan")({ component: Page });

function Page() {
  const q = useAdminQuery(["admin-pelanggan"], async () => {
    const { data, error } = await supabase.from("pelanggan").select("*").order("id_pelanggan");
    if (error) throw error;
    return data;
  });
  const top = useAdminQuery(["v_pelanggan_teratas"], async () => {
    const { data, error } = await supabase.from("v_pelanggan_teratas").select("*");
    if (error) throw error;
    return data;
  });
  const belanja = new Map((top.data ?? []).map((t) => [t.id_pelanggan, t]));
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel pelanggan + view v_pelanggan_teratas" title="Pelanggan" />
      <DataTable
        rows={q.data}
        loading={q.isLoading}
        rowKey={(r) => r.id_pelanggan}
        kolom={[
          { key: "id_pelanggan", label: "id_pelanggan", render: (r) => <IdChip id={r.id_pelanggan} /> },
          { key: "nama_pelanggan", label: "nama_pelanggan" },
          { key: "no_hp", label: "no_hp" },
          { key: "kota", label: "kota" },
          { key: "trx", label: "jumlah_transaksi", align: "right", render: (r) => String(belanja.get(r.id_pelanggan)?.jumlah_transaksi ?? 0) },
          { key: "total", label: "total_belanja", align: "right", render: (r) => formatRupiah(belanja.get(r.id_pelanggan)?.total_belanja ?? 0) },
        ]}
      />
    </div>
  );
}
