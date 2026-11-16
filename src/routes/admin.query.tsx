import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/PageHeader";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { LAPORAN, type Laporan } from "@/lib/laporan";

export const Route = createFileRoute("/admin/query")({ component: Page });

function Hasil({ l }: { l: Laporan }) {
  const q = useAdminQuery([l.view, "query-page"], async () => {
    const { data, error } = await supabase.from(l.view).select("*").limit(10);
    if (error) throw error;
    return data as Record<string, unknown>[];
  });
  const rows = q.data ?? [];
  const cols = rows[0] ? Object.keys(rows[0]) : [];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead><tr>{cols.map((c) => <th key={c} className="border-b px-2 py-1.5 text-left font-mono">{c}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>{cols.map((c) => <td key={c} className="border-b px-2 py-1.5">{String(r[c] ?? "-")}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Page() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Sama dengan CREATE VIEW di file SQL" title="Query laporan" />
      {LAPORAN.map((l) => (
        <div key={l.kode} className="surface-card space-y-3 p-5">
          <div className="flex items-center gap-2"><IdChip id={l.kode} /><h2 className="text-lg font-extrabold">{l.judul}</h2></div>
          <p className="text-sm text-muted-foreground">{l.penjelasan} Dipakai di: {l.dipakaiDi}.</p>
          <pre className="sql-block">{`CREATE VIEW ${l.view} AS\n${l.sql}\n\nSELECT * FROM ${l.view};`}</pre>
          <Hasil l={l} />
        </div>
      ))}
    </div>
  );
}
