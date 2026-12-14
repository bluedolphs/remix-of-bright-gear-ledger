import { Link } from "@tanstack/react-router";
import { ShoppingBag, Store, LayoutDashboard } from "lucide-react";
import type { ReactNode } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";

const NAV = [
  { to: "/produk", label: "Semua Produk" },
  { to: "/cabang", label: "Cabang Toko" },
  { to: "/jasa-instalasi", label: "Jasa Instalasi" },
] as const;

export function SiteLayout({ children }: { children: ReactNode }) {
  const { count } = useCart();
  const { session } = useAuth();

  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs">
          <span className="font-mono text-ink-muted">Elektronik &amp; jasa instalasi</span>
          <span className="hidden text-ink-muted sm:inline">Gratis ongkir & pasang untuk area Surabaya</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-md bg-primary font-display text-lg font-black text-primary-foreground">
              N
            </span>
            <span className="leading-none">
              <span className="block font-display text-lg font-extrabold tracking-tight">Nusa Elektronika</span>
              <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                sejak 1978
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link
              to={session ? "/admin" : "/login"}
              className="hidden items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline-flex"
            >
              <LayoutDashboard className="size-4" />
              Admin
            </Link>
            <Link
              to="/keranjang"
              className="relative inline-flex items-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-ink-foreground hover:bg-ink/90"
            >
              <ShoppingBag className="size-4" />
              Keranjang
              {count > 0 && (
                <span className="grid min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">
                  {count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-20 bg-ink text-ink-foreground">
        <div className="stripe-rule" />
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-3">
          <div>
            <p className="font-display text-xl font-extrabold">Nusa Elektronika</p>
            <p className="mt-2 max-w-xs text-sm text-ink-muted">
              Elektronik rumah dan jasa instalasi dari cabang terdekat. Stok produk, pesanan, dan layanan
              pemasangan dikelola dalam satu sistem toko.
            </p>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-ink-muted">Belanja</p>
            <ul className="mt-3 space-y-2">
              <li><Link to="/produk" className="hover:text-primary">Semua produk</Link></li>
              <li><Link to="/keranjang" className="hover:text-primary">Keranjang</Link></li>
              <li><Link to="/cabang" className="hover:text-primary">Cabang toko</Link></li>
              <li><Link to="/jasa-instalasi" className="hover:text-primary">Jasa instalasi</Link></li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="eyebrow text-ink-muted">Internal</p>
            <ul className="mt-3 space-y-2">
              <li><Link to="/admin" className="inline-flex items-center gap-2 hover:text-primary"><Store className="size-4" />Dashboard admin</Link></li>
              <li><Link to="/admin/query" className="hover:text-primary">Query laporan</Link></li>
              <li><Link to="/admin/struktur" className="hover:text-primary">Struktur database</Link></li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
