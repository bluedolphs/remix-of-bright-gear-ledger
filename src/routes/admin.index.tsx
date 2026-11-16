import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/admin/PageHeader";
import { useAdminQuery } from "@/components/admin/useAdmin";
import { IdChip } from "@/components/site/IdChip";
import { formatAngka, formatRupiah } from "@/lib/format";

export const Route = createFileRoute("/admin/")({
  component: Dashboard,
});

async function ambil<T extends string>(view: T) {
  const { data, error } = await supabase.from(view as "v_penjualan_per_bulan").select("*");
  if (error) throw error;
  return data;
}

function Dashboard() {
  const bulan = useAdminQuery(["v_penjualan_per_bulan"], () => ambil("v_penjualan_per_bulan"));
  const cabang = useAdminQuery(["v_penjualan_per_cabang"], async () => {
    const { data, error } = await supabase.from("v_penjualan_per_cabang").select("*");
    if (error) throw error;
    return data;
  });
  const terlaris = useAdminQuery(["v_produk_terlaris", 5], async () => {
    const { data, error } = await supabase.from("v_produk_terlaris").select("*").limit(5);
    if (error) throw error;
    return data;
  });
  const menipis = useAdminQuery(["v_stok_menipis", 8], async () => {
    const { data, error } = await supabase.from("v_stok_menipis").select("*").limit(8);
    if (error) throw error;
    return data;
  });
  const hitung = useAdminQuery(["dashboard-hitung"], async () => {
    const [p, pl, pr] = await Promise.all([
      supabase.from("produk").select("*", { count: "exact", head: true }),
      supabase.from("pelanggan").select("*", { count: "exact", head: true }),
      supabase.from("penjualan").select("*", { count: "exact", head: true }).eq("status", "Diproses"),
    ]);
    return { produk: p.count ?? 0, pelanggan: pl.count ?? 0, diproses: pr.count ?? 0 };
  });

  const omzet = (bulan.data ?? []).reduce((s, b) => s + Number(b.total_omzet ?? 0), 0);
  const transaksi = (bulan.data ?? []).reduce((s, b) => s + Number(b.jumlah_transaksi ?? 0), 0);
  const maxCabang = Math.max(1, ...(cabang.data ?? []).map((c) => Number(c.total_omzet ?? 0)));

  const kpi = [
    { label: "Total omzet", value: formatRupiah(omzet), sub: "v_penjualan_per_bulan" },
    { label: "Transaksi", value: formatAngka(transaksi), sub: `${hitung.data?.diproses ?? 0} masih diproses` },
    { label: "Produk", value: formatAngka(hitung.data?.produk), sub: "tabel produk" },
    { label: "Pelanggan", value: formatAngka(hitung.data?.pelanggan), sub: "tabel pelanggan" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Ringkasan bisnis" title="Dashboard" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpi.map((k) => (
          <div key={k.label} className="surface-card p-5">
            <p className="eyebrow">{k.label}</p>
            <p className="mt-2 font-display text-2xl font-black">{k.value}</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="surface-card p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Omzet per bulan</h2>
            <IdChip id="Q05" />
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(bulan.data ?? []).map((b) => ({ bulan: b.bulan, omzet: Number(b.total_omzet) / 1_000_000 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="bulan" tick={{ fontSize: 12 }} stroke="var(--color-muted-foreground)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--color-muted-foreground)" unit=" jt" />
                <Tooltip formatter={(v: number) => `Rp${v.toFixed(1)} juta`} />
                <Bar dataKey="omzet" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="surface-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Omzet per cabang</h2>
            <IdChip id="Q03" />
          </div>
          <div className="mt-4 space-y-3">
            {(cabang.data ?? []).map((c) => (
              <div key={c.id_cabang}>
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-2"><IdChip id={c.id_cabang} />{c.nama_cabang?.replace("Cabang ", "")}</span>
                  <span className="font-semibold tabular-nums">{formatRupiah(c.total_omzet)}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-muted">
                  <div className="h-1.5 rounded-full bg-ink" style={{ width: `${(Number(c.total_omzet) / maxCabang) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Produk terlaris</h2>
            <IdChip id="Q04" />
          </div>
          <ol className="mt-4 divide-y text-sm">
            {(terlaris.data ?? []).map((p, i) => (
              <li key={p.id_produk} className="flex items-center gap-3 py-2.5">
                <span className="w-5 font-mono text-muted-foreground">{i + 1}</span>
                <IdChip id={p.id_produk} />
                <span className="flex-1 truncate">{p.nama_produk}</span>
                <span className="font-semibold">{p.total_terjual} unit</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="surface-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Stok menipis</h2>
            <Link to="/admin/pembelian" className="text-sm font-semibold text-primary hover:underline">Buat pembelian →</Link>
          </div>
          <ul className="mt-4 divide-y text-sm">
            {(menipis.data ?? []).map((s) => (
              <li key={`${s.id_cabang}-${s.id_produk}`} className="flex items-center gap-3 py-2.5">
                <IdChip id={s.id_cabang} />
                <IdChip id={s.id_produk} />
                <span className="flex-1 truncate">{s.nama_produk}</span>
                <span className="font-semibold text-primary">{s.jumlah} unit</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
