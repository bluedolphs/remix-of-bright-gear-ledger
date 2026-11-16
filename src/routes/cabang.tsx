import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Clock, MapPin, Phone } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { IdChip } from "@/components/site/IdChip";
import { cabangQuery } from "@/lib/katalog";

export const Route = createFileRoute("/cabang")({
  head: () => ({
    meta: [
      { title: "Cabang Toko — Nusa Elektronika" },
      { name: "description", content: "Alamat dan jam buka 8 cabang Nusa Elektronika di Surabaya, Sidoarjo, Malang, Jakarta, Bandung, dan Yogyakarta." },
      { property: "og:title", content: "Cabang Toko — Nusa Elektronika" },
      { property: "og:description", content: "Alamat dan jam buka 8 cabang Nusa Elektronika." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(cabangQuery),
  component: CabangPage,
});

function CabangPage() {
  const { data: cabang } = useSuspenseQuery(cabangQuery);
  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-10">
        <p className="eyebrow">SELECT * FROM cabang</p>
        <h1 className="mt-1 text-4xl font-black">Cabang toko</h1>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {cabang.map((c) => (
            <div key={c.id_cabang} className="surface-card p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold">{c.nama_cabang}</h2>
                <IdChip id={c.id_cabang} />
              </div>
              <p className="eyebrow mt-1">{c.kota}</p>
              <ul className="mt-4 space-y-2 text-sm">
                <li className="flex gap-2"><MapPin className="size-4 shrink-0 text-primary" />{c.alamat}</li>
                <li className="flex gap-2"><Phone className="size-4 shrink-0 text-primary" />{c.telepon}</li>
                <li className="flex gap-2"><Clock className="size-4 shrink-0 text-primary" />{c.jam_operasional}</li>
              </ul>
            </div>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
