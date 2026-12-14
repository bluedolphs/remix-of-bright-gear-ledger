import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Check, Phone, Wrench } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SiteLayout } from "@/components/site/SiteLayout";
import { cabangQuery, jasaInstalasiQuery } from "@/lib/katalog";
import { useCart } from "@/lib/cart";

export const Route = createFileRoute("/jasa-instalasi")({
  head: () => ({
    meta: [
      { title: "Jasa Instalasi AC, TV & Mesin Cuci — Nusa Elektronika" },
      { name: "description", content: "Pilih jasa instalasi AC, TV, atau mesin cuci dan konsultasikan jadwal serta biaya dengan cabang Nusa Elektronika." },
      { property: "og:title", content: "Jasa Instalasi — Nusa Elektronika" },
      { property: "og:description", content: "Layanan pemasangan AC, TV, dan mesin cuci dengan konfirmasi dari cabang pilihan Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(jasaInstalasiQuery),
      context.queryClient.ensureQueryData(cabangQuery),
    ]);
  },
  component: JasaInstalasiPage,
});

function JasaInstalasiPage() {
  const { data: layanan } = useSuspenseQuery(jasaInstalasiQuery);
  const { data: cabang } = useSuspenseQuery(cabangQuery);
  const { jasa, toggleJasa } = useCart();
  const navigate = useNavigate();
  const [idLayanan, setIdLayanan] = useState("JSI001");
  const [idCabang, setIdCabang] = useState("CBG01");
  const cabangTerpilih = cabang.find((c) => c.id_cabang === idCabang) ?? cabang[0];

  function pilihLayanan(idJasa: string, namaJasa: string) {
    if (!jasa.includes(idJasa)) toggleJasa(idJasa);
    toast.success(`${namaJasa} dipilih. Tambahkan produk, lalu periksa pilihan saat checkout.`);
    void navigate({ to: "/produk" });
  }

  return (
    <SiteLayout>
      <section className="border-b bg-muted/60">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
          <p className="eyebrow">Nusa Elektronika · layanan rumah</p>
          <h1 className="mt-3 text-4xl font-black md:text-5xl">Jasa instalasi</h1>
          <p className="mt-5 max-w-2xl text-muted-foreground">
            Dari pemasangan hingga perangkat siap digunakan. Temukan layanan untuk elektronik Anda dan
            konsultasikan dengan cabang terdekat.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-extrabold">Layanan pemasangan</h2>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {layanan.map((j, index) => (
            <article key={j.id_jasa} className="surface-card flex flex-col overflow-hidden">
              <img
                src={j.gambar_url ?? "/images/kategori/ktg01.jpg"}
                alt={j.nama_jasa}
                width={816}
                height={612}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "auto"}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-extrabold">{j.nama_jasa}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{j.deskripsi}</p>
                <p className="mt-4 flex items-center gap-2 text-sm">
                  <Check className="size-4 shrink-0 text-primary" /> {j.cakupan}
                </p>
                <Button
                  variant="outline"
                  className="mt-5 w-full"
                  onClick={() => pilihLayanan(j.id_jasa, j.nama_jasa)}
                >
                  <Wrench /> {jasa.includes(j.id_jasa) ? "Layanan dipilih · belanja produk" : "Pilih layanan"}
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="kontak-cabang" className="border-t bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-2 md:items-start">
          <div>
            <p className="eyebrow">Konsultasi pemasangan</p>
            <h2 className="mt-2 text-3xl font-black">Hubungi cabang pilihan Anda</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Cabang akan mengonfirmasi kebutuhan, jadwal, dan biaya pemasangan sebelum pekerjaan dilakukan.
              Pilihan layanan saat checkout belum menambahkan biaya ke total barang.
            </p>
          </div>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="jenis-layanan">Jenis layanan</Label>
              <Select value={idLayanan} onValueChange={setIdLayanan}>
                <SelectTrigger id="jenis-layanan"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {layanan.map((j) => <SelectItem key={j.id_jasa} value={j.id_jasa}>{j.nama_jasa}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cabang-konsultasi">Cabang</Label>
              <Select value={idCabang} onValueChange={setIdCabang}>
                <SelectTrigger id="cabang-konsultasi"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {cabang.map((c) => <SelectItem key={c.id_cabang} value={c.id_cabang}>{c.nama_cabang} · {c.kota}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button asChild variant="hero" size="lg" className="w-full" disabled={!cabangTerpilih?.telepon}>
              <a href={cabangTerpilih?.telepon ? `tel:${cabangTerpilih.telepon}` : undefined}>
                <Phone /> Hubungi {cabangTerpilih?.nama_cabang ?? "cabang"}
              </a>
            </Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
