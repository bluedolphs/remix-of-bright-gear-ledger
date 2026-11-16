import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import {
  BarChart3, Boxes, Building2, Database, FileCode2, LogOut, Package, ShoppingCart, Truck, Users, UserSquare2, Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin — Nusa Elektronika" },
      { name: "description", content: "Kelola produk, stok, penjualan, pembelian, dan laporan." },
      { property: "og:title", content: "Dashboard Admin — Nusa Elektronika" },
      { property: "og:description", content: "Kelola produk, stok, penjualan, pembelian, dan laporan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminLayout,
});

const MENU = [
  { to: "/admin", label: "Dashboard", icon: BarChart3, exact: true },
  { to: "/admin/produk", label: "Produk", icon: Package },
  { to: "/admin/stok", label: "Stok Cabang", icon: Boxes },
  { to: "/admin/penjualan", label: "Penjualan", icon: ShoppingCart },
  { to: "/admin/pembelian", label: "Pembelian", icon: Truck },
  { to: "/admin/pelanggan", label: "Pelanggan", icon: Users },
  { to: "/admin/karyawan", label: "Karyawan", icon: UserSquare2 },
  { to: "/admin/supplier", label: "Supplier", icon: Building2 },
  { to: "/admin/query", label: "Query Laporan", icon: FileCode2 },
  { to: "/admin/struktur", label: "Struktur DB", icon: Database },
] as const;

function AdminLayout() {
  const { session, loading, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) navigate({ to: "/login" });
  }, [loading, session, navigate]);

  if (loading || !session) {
    return <div className="grid min-h-screen place-items-center text-muted-foreground">Memuat...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="grid min-h-screen place-items-center px-4">
        <div className="surface-card max-w-md p-8 text-center">
          <h1 className="text-2xl font-black">Belum punya akses admin</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Akun {session.user.email} sudah masuk, tetapi belum memiliki peran admin di tabel user_roles.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button asChild variant="outline"><Link to="/">Ke toko</Link></Button>
            <Button onClick={() => signOut()}>Keluar</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:flex">
        <Link to="/" className="flex items-center gap-2 px-5 py-5">
          <span className="grid size-8 place-items-center rounded-md bg-sidebar-primary font-display font-black text-sidebar-primary-foreground">N</span>
          <span className="font-display font-extrabold">Nusa Admin</span>
        </Link>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
          {MENU.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              activeOptions={{ exact: "exact" in m }}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold" }}
            >
              <m.icon className="size-4" />
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="border-t border-sidebar-border p-3 text-xs">
          <p className="truncate px-2 text-sidebar-foreground/60">{session.user.email}</p>
          <div className="mt-2 flex gap-1">
            <Link to="/" className="flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 hover:bg-sidebar-accent"><Store className="size-3.5" />Toko</Link>
            <button onClick={() => signOut()} className="flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 hover:bg-sidebar-accent"><LogOut className="size-3.5" />Keluar</button>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex gap-1 overflow-x-auto border-b bg-sidebar p-2 md:hidden">
          {MENU.map((m) => (
            <Link key={m.to} to={m.to} activeOptions={{ exact: "exact" in m }} className="whitespace-nowrap rounded-md px-3 py-1.5 text-xs text-sidebar-foreground/75" activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
              {m.label}
            </Link>
          ))}
        </div>
        <div className="mx-auto max-w-6xl p-6 md:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
