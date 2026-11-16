import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { IdChip } from "./IdChip";
import { formatRupiah } from "@/lib/format";
import { useCart } from "@/lib/cart";

export type ProdukKatalog = {
  id_produk: string | null;
  nama_produk: string | null;
  model: string | null;
  nama_merek: string | null;
  nama_kategori: string | null;
  harga_jual: number | null;
  gambar_url: string | null;
  total_stok: number | null;
  garansi_bulan: number | null;
};

export function ProductCard({ p }: { p: ProdukKatalog }) {
  const { add } = useCart();
  const habis = Number(p.total_stok ?? 0) <= 0;

  return (
    <div className="group surface-card flex flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-lift)]">
      <Link to="/produk/$id" params={{ id: p.id_produk! }} className="relative block bg-muted">
        <img
          src={p.gambar_url ?? "/images/kategori/ktg01.jpg"}
          alt={p.nama_produk ?? ""}
          loading="lazy"
          width={816}
          height={816}
          className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <IdChip id={p.id_produk} className="bg-card" />
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="eyebrow">{p.nama_merek} · {p.nama_kategori}</p>
        <Link to="/produk/$id" params={{ id: p.id_produk! }} className="font-display text-base font-bold leading-snug hover:text-primary">
          {p.nama_produk}
        </Link>
        <p className="font-mono text-xs text-muted-foreground">{p.model}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <span className="price-tag text-lg">{formatRupiah(p.harga_jual)}</span>
            <p className="mt-1 text-xs text-muted-foreground">
              {habis ? "Stok habis" : `Stok ${p.total_stok} unit · garansi ${p.garansi_bulan} bln`}
            </p>
          </div>
          <Button
            size="icon"
            aria-label={`Tambah ${p.nama_produk} ke keranjang`}
            disabled={habis}
            onClick={() => {
              add({
                id_produk: p.id_produk!,
                nama_produk: p.nama_produk ?? "",
                harga_jual: Number(p.harga_jual),
                gambar_url: p.gambar_url,
              });
              toast.success(`${p.nama_produk} masuk keranjang`);
            }}
          >
            <Plus />
          </Button>
        </div>
      </div>
    </div>
  );
}
