import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { katalogQuery, kategoriQuery, merekQuery } from "@/lib/katalog";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  kategori: z.string().optional(),
  merek: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/produk/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Semua Produk — Nusa Elektronika" },
      { name: "description", content: "Katalog TV, kulkas, mesin cuci, AC, smartphone, laptop, audio, dan peralatan dapur." },
      { property: "og:title", content: "Semua Produk — Nusa Elektronika" },
      { property: "og:description", content: "Katalog lengkap produk elektronik dengan stok per cabang." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(katalogQuery),
      context.queryClient.ensureQueryData(kategoriQuery),
      context.queryClient.ensureQueryData(merekQuery),
    ]);
  },
  component: ProdukPage,
});

function ProdukPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/produk/" });
  const { data: produk } = useSuspenseQuery(katalogQuery);
  const { data: kategori } = useSuspenseQuery(kategoriQuery);
  const { data: merek } = useSuspenseQuery(merekQuery);

  const q = (search.q ?? "").toLowerCase();
  const hasil = produk.filter(
    (p) =>
      (!search.kategori || p.id_kategori === search.kategori) &&
      (!search.merek || p.id_merek === search.merek) &&
      (!q || `${p.nama_produk} ${p.model} ${p.id_produk}`.toLowerCase().includes(q)),
  );

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-3 py-1.5 text-sm transition-colors",
      active ? "border-ink bg-ink text-ink-foreground" : "bg-card hover:border-foreground/40",
    );

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <p className="eyebrow">SELECT * FROM v_katalog_produk</p>
        <h1 className="mt-1 text-4xl font-black">Semua produk</h1>

        <div className="relative mt-6 max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            defaultValue={search.q}
            placeholder="Cari nama, model, atau ID (mis. PRD001)"
            className="bg-card pl-9"
            onChange={(e) => navigate({ search: (s) => ({ ...s, q: e.target.value || undefined }), replace: true })}
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link to="/produk" search={(s) => ({ ...s, kategori: undefined })} className={chip(!search.kategori)}>
            Semua kategori
          </Link>
          {kategori.map((k) => (
            <Link key={k.id_kategori} to="/produk" search={(s) => ({ ...s, kategori: k.id_kategori })} className={chip(search.kategori === k.id_kategori)}>
              {k.nama_kategori}
            </Link>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          <Link to="/produk" search={(s) => ({ ...s, merek: undefined })} className={chip(!search.merek)}>
            Semua merek
          </Link>
          {merek.map((m) => (
            <Link key={m.id_merek} to="/produk" search={(s) => ({ ...s, merek: m.id_merek })} className={chip(search.merek === m.id_merek)}>
              {m.nama_merek}
            </Link>
          ))}
        </div>

        <p className="mt-6 text-sm text-muted-foreground">{hasil.length} produk ditemukan</p>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {hasil.map((p) => (
            <ProductCard key={p.id_produk} p={p} />
          ))}
        </div>
        {hasil.length === 0 && (
          <div className="surface-card mt-4 p-10 text-center text-muted-foreground">Tidak ada produk yang cocok.</div>
        )}
      </div>
    </SiteLayout>
  );
}
