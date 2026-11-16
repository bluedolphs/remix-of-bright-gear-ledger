import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/site/SiteLayout";
import { IdChip } from "@/components/site/IdChip";
import { produkDetailQuery } from "@/lib/katalog";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/produk/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(produkDetailQuery(params.id));
    if (!data.produk) throw notFound();
    return { nama: data.produk.nama_produk, deskripsi: data.produk.deskripsi };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.nama ?? "Produk"} — Nusa Elektronika` },
      { name: "description", content: loaderData?.deskripsi ?? "Detail produk elektronik." },
      { property: "og:title", content: `${loaderData?.nama ?? "Produk"} — Nusa Elektronika` },
      { property: "og:description", content: loaderData?.deskripsi ?? "Detail produk elektronik." },
      { property: "og:type", content: "product" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  notFoundComponent: () => (
    <SiteLayout>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-black">Produk tidak ditemukan</h1>
        <Link to="/produk" className="mt-4 inline-block text-primary hover:underline">Kembali ke katalog</Link>
      </div>
    </SiteLayout>
  ),
  component: ProdukDetail,
});

function ProdukDetail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(produkDetailQuery(id));
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const p = data.produk!;
  const totalStok = data.stok.reduce((s, x) => s + Number(x.jumlah ?? 0), 0);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <nav className="text-sm text-muted-foreground">
          <Link to="/produk" className="hover:text-foreground">Produk</Link> /{" "}
          <Link to="/produk" search={{ kategori: p.id_kategori }} className="hover:text-foreground">
            {p.kategori?.nama_kategori}
          </Link>
        </nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div className="surface-card overflow-hidden">
            <img src={p.gambar_url ?? ""} alt={p.nama_produk} width={816} height={816} className="aspect-square w-full object-cover" />
          </div>
          <div>
            <div className="flex flex-wrap gap-2">
              <IdChip id={p.id_produk} />
              <IdChip id={p.id_kategori} />
              <IdChip id={p.id_merek} />
            </div>
            <p className="eyebrow mt-4">{p.merek?.nama_merek} · {p.merek?.negara_asal}</p>
            <h1 className="mt-2 text-4xl font-black leading-tight">{p.nama_produk}</h1>
            <p className="mt-2 font-mono text-sm text-muted-foreground">Model {p.model}</p>
            <div className="mt-6"><span className="price-tag text-3xl">{formatRupiah(p.harga_jual)}</span></div>
            <p className="mt-6 text-lg">{p.deskripsi}</p>
            <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
              <li>Garansi resmi {p.garansi_bulan} bulan</li>
              <li>Total stok {totalStok} unit di {data.stok.filter((s) => Number(s.jumlah) > 0).length} cabang</li>
            </ul>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex items-center rounded-md border bg-card">
                <Button variant="ghost" size="icon" aria-label="Kurangi" onClick={() => setQty((q) => Math.max(1, q - 1))}><Minus /></Button>
                <span className="w-10 text-center font-mono">{qty}</span>
                <Button variant="ghost" size="icon" aria-label="Tambah" onClick={() => setQty((q) => Math.min(20, q + 1))}><Plus /></Button>
              </div>
              <Button
                size="xl"
                variant="hero"
                disabled={totalStok <= 0}
                onClick={() => {
                  add({ id_produk: p.id_produk, nama_produk: p.nama_produk, harga_jual: Number(p.harga_jual), gambar_url: p.gambar_url }, qty);
                  toast.success(`${qty} × ${p.nama_produk} masuk keranjang`);
                }}
              >
                <ShoppingBag /> Tambah ke keranjang
              </Button>
            </div>

            <div className="mt-10">
              <p className="eyebrow">View v_stok_per_cabang</p>
              <h2 className="mt-1 text-xl font-extrabold">Stok di setiap cabang</h2>
              <div className="surface-card mt-3 divide-y">
                {data.stok.map((s) => (
                  <div key={s.id_cabang} className="flex items-center justify-between px-4 py-2.5 text-sm">
                    <span className="flex items-center gap-2">
                      <IdChip id={s.id_cabang} />
                      {s.nama_cabang}
                    </span>
                    <span className={Number(s.jumlah) < 5 ? "font-semibold text-primary" : "font-semibold"}>
                      {s.jumlah} unit
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
