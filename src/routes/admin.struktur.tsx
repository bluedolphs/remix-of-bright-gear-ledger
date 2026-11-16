import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/admin/PageHeader";
import { IdChip } from "@/components/site/IdChip";
import { ID_FORMAT } from "@/lib/id-format";

export const Route = createFileRoute("/admin/struktur")({ component: Page });

const RELASI: Record<string, string> = {
  produk: "id_kategori → kategori, id_merek → merek",
  karyawan: "id_cabang → cabang",
  penjualan: "id_pelanggan → pelanggan, id_karyawan → karyawan, id_cabang → cabang",
  detail_penjualan: "id_penjualan → penjualan, id_produk → produk",
  pembelian: "id_supplier → supplier, id_cabang → cabang, id_karyawan → karyawan",
  detail_pembelian: "id_pembelian → pembelian, id_produk → produk",
};

function Page() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Tabel, primary key, dan relasi" title="Struktur database" />
      <div className="surface-card divide-y">
        {Object.entries(ID_FORMAT).map(([tabel, f]) => (
          <div key={tabel} className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
            <span className="w-40 font-mono font-semibold">{tabel}</span>
            <IdChip id={f.contoh} />
            <span className="text-muted-foreground">{RELASI[tabel] ?? "tabel master"}</span>
          </div>
        ))}
        <div className="flex flex-wrap items-center gap-3 px-5 py-3 text-sm">
          <span className="w-40 font-mono font-semibold">stok</span>
          <IdChip id="CBG01 + PRD001" />
          <span className="text-muted-foreground">PK gabungan: id_cabang → cabang, id_produk → produk</span>
        </div>
      </div>
    </div>
  );
}
