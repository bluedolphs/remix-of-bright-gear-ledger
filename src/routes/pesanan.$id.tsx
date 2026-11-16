import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/site/SiteLayout";
import { IdChip } from "@/components/site/IdChip";
import { ambilPesanan } from "@/lib/toko.functions";
import { formatRupiah, formatTanggal } from "@/lib/format";

export const Route = createFileRoute("/pesanan/$id")({
  loader: async ({ params }) => {
    const p = await ambilPesanan({ data: { id: params.id } });
    if (!p) throw notFound();
    return p;
  },
  head: ({ params }) => ({
    meta: [
      { title: `Pesanan ${params.id} — Nusa Elektronika` },
      { name: "description", content: "Konfirmasi pesanan online Nusa Elektronika." },
      { property: "og:title", content: `Pesanan ${params.id} — Nusa Elektronika` },
      { property: "og:description", content: "Konfirmasi pesanan online Nusa Elektronika." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-black">Pesanan tidak ditemukan</h1>
        <Link to="/produk" className="mt-4 inline-block text-primary hover:underline">Kembali belanja</Link>
      </div>
    </SiteLayout>
  ),
  component: PesananPage,
});

function PesananPage() {
  const p = Route.useLoaderData();
  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface-card overflow-hidden">
          <div className="bg-ink p-8 text-ink-foreground">
            <CheckCircle2 className="size-10 text-success" />
            <h1 className="mt-4 text-3xl font-black">Terima kasih, {p.nama_depan}!</h1>
            <p className="mt-2 text-ink-muted">Pesanan tersimpan di database dengan ID berikut.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <IdChip id={p.id_penjualan} ink className="text-sm" />
              <IdChip id={p.id_pelanggan} ink className="text-sm" />
              <IdChip id={p.id_cabang} ink className="text-sm" />
            </div>
          </div>
          <div className="grid gap-4 border-b p-6 text-sm sm:grid-cols-3">
            <div><p className="eyebrow">Tanggal</p><p className="mt-1 font-semibold">{formatTanggal(p.tanggal, true)}</p></div>
            <div><p className="eyebrow">Cabang</p><p className="mt-1 font-semibold">{p.nama_cabang}</p></div>
            <div><p className="eyebrow">Status</p><p className="mt-1 font-semibold">{p.status} · {p.metode_pembayaran}</p></div>
          </div>
          <div className="divide-y">
            {p.items.map((i) => (
              <div key={i.id_detail_penjualan} className="flex items-center justify-between gap-4 px-6 py-3 text-sm">
                <div>
                  <div className="flex gap-1.5"><IdChip id={i.id_detail_penjualan} /><IdChip id={i.id_produk} /></div>
                  <p className="mt-1 font-semibold">{i.nama_produk}</p>
                  <p className="text-muted-foreground">{i.jumlah} × {formatRupiah(i.harga_satuan)}</p>
                </div>
                <p className="font-semibold">{formatRupiah(i.subtotal)}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between bg-muted p-6">
            <span className="font-semibold">Total</span>
            <span className="price-tag text-2xl">{formatRupiah(p.total)}</span>
          </div>
        </div>
        <div className="mt-6 text-center">
          <Button asChild variant="outline"><Link to="/produk">Belanja lagi</Link></Button>
        </div>
      </div>
    </SiteLayout>
  );
}
