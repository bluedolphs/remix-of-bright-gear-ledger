import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Database, MapPin, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductCard } from "@/components/site/ProductCard";
import { IdChip } from "@/components/site/IdChip";
import { cabangQuery, katalogQuery, kategoriQuery } from "@/lib/katalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nusa Elektronika — TV, Kulkas, AC & Gadget" },
      { name: "description", content: "Belanja TV, kulkas, AC, mesin cuci, smartphone, dan laptop dengan stok real-time di 8 cabang." },
      { property: "og:title", content: "Nusa Elektronika — TV, Kulkas, AC & Gadget" },
      { property: "og:description", content: "Belanja elektronik dengan stok real-time di 8 cabang." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(katalogQuery),
      context.queryClient.ensureQueryData(kategoriQuery),
      context.queryClient.ensureQueryData(cabangQuery),
    ]);
  },
  component: Index,
});

function Index() {
  const { data: produk } = useSuspenseQuery(katalogQuery);
  const { data: kategori } = useSuspenseQuery(kategoriQuery);
  const { data: cabang } = useSuspenseQuery(cabangQuery);
  const pilihan = ["PRD001", "PRD015", "PRD019", "PRD023", "PRD007", "PRD030", "PRD025", "PRD011"]
    .map((id) => produk.find((p) => p.id_produk === id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-ink">
        <img
          src="/images/hero.jpg"
          alt="Ruang keluarga dengan smart TV besar"
          width={1600}
          height={912}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 md:py-32">
          <p className="eyebrow animate-rise text-ink-muted">Your lifetime electronics partner</p>
          <h1 className="animate-rise mt-4 max-w-2xl text-5xl font-black leading-[0.95] text-ink-foreground md:text-7xl">
            Elektronik rumah,<br />
            <span className="text-primary">stoknya jujur.</span>
          </h1>
          <p className="animate-rise mt-6 max-w-lg text-lg text-ink-muted">
            {produk.length} produk dari {new Set(produk.map((p) => p.id_merek)).size} merek, tersedia di {cabang.length} cabang.
            Jumlah stok yang kamu lihat langsung dari database.
          </p>
          <div className="animate-rise mt-8 flex flex-wrap gap-3">
            <Button asChild variant="hero" size="xl">
              <Link to="/produk">
                Belanja sekarang <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="hero-outline" size="xl">
              <Link to="/cabang">
                <MapPin /> Cari cabang
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:grid-cols-3">
          {[
            { icon: Truck, t: "Jasa instalasi tersedia", d: "Untuk AC, TV, dan mesin cuci" },
            { icon: ShieldCheck, t: "Garansi resmi", d: "12 – 60 bulan sesuai merek" },
            { icon: Database, t: "Stok real-time", d: "Tersambung ke tabel stok" },
          ].map((f) => (
            <div key={f.t} className="flex items-center gap-3">
              <f.icon className="size-6 text-primary" />
              <div>
                <p className="font-semibold">{f.t}</p>
                <p className="text-sm text-muted-foreground">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">Tabel kategori</p>
            <h2 className="mt-1 text-3xl font-extrabold">Belanja per kategori</h2>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kategori.map((k) => (
            <Link
              key={k.id_kategori}
              to="/produk"
              search={{ kategori: k.id_kategori }}
              className="group surface-card flex items-center gap-3 p-3 transition-colors hover:border-primary"
            >
              <img
                src={`/images/kategori/${k.id_kategori.toLowerCase()}.jpg`}
                alt=""
                loading="lazy"
                width={816}
                height={816}
                className="size-14 rounded-md object-cover"
              />
              <div className="min-w-0">
                <p className="truncate font-display font-bold group-hover:text-primary">{k.nama_kategori}</p>
                <IdChip id={k.id_kategori} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow">View v_katalog_produk</p>
            <h2 className="mt-1 text-3xl font-extrabold">Pilihan minggu ini</h2>
          </div>
          <Link to="/produk" className="text-sm font-semibold text-primary hover:underline">
            Lihat semua →
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {pilihan.map((p) => (
            <ProductCard key={p.id_produk} p={p} />
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
