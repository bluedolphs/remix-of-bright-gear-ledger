import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartItem = {
  id_produk: string;
  nama_produk: string;
  harga_jual: number;
  gambar_url: string | null;
  jumlah: number;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  total: number;
  jasa: string[];
  add: (item: Omit<CartItem, "jumlah">, jumlah?: number) => void;
  toggleJasa: (id_jasa: string) => void;
  setJumlah: (id_produk: string, jumlah: number) => void;
  remove: (id_produk: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "nusa-keranjang";
const JASA_STORAGE_KEY = "nusa-jasa-instalasi";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [jasa, setJasa] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
      const rawJasa = window.localStorage.getItem(JASA_STORAGE_KEY);
      if (rawJasa) {
        const pilihan: unknown = JSON.parse(rawJasa);
        if (Array.isArray(pilihan)) {
          setJasa(pilihan.filter((id): id is string => typeof id === "string" && /^JSI\d{3}$/.test(id)));
        }
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      window.localStorage.setItem(JASA_STORAGE_KEY, JSON.stringify(jasa));
    }
  }, [items, jasa, loaded]);

  const add = useCallback((item: Omit<CartItem, "jumlah">, jumlah = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.id_produk === item.id_produk);
      if (found) {
        return prev.map((i) =>
          i.id_produk === item.id_produk ? { ...i, jumlah: i.jumlah + jumlah } : i,
        );
      }
      return [...prev, { ...item, jumlah }];
    });
  }, []);

  const setJumlah = useCallback((id_produk: string, jumlah: number) => {
    setItems((prev) =>
      jumlah <= 0
        ? prev.filter((i) => i.id_produk !== id_produk)
        : prev.map((i) => (i.id_produk === id_produk ? { ...i, jumlah } : i)),
    );
  }, []);

  const remove = useCallback((id_produk: string) => {
    setItems((prev) => prev.filter((i) => i.id_produk !== id_produk));
  }, []);

  const toggleJasa = useCallback((id_jasa: string) => {
    setJasa((prev) => (prev.includes(id_jasa) ? prev.filter((id) => id !== id_jasa) : [...prev, id_jasa]));
  }, []);

  const clear = useCallback(() => {
    setItems([]);
    setJasa([]);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.reduce((s, i) => s + i.jumlah, 0),
      total: items.reduce((s, i) => s + i.jumlah * i.harga_jual, 0),
      jasa,
      add,
      toggleJasa,
      setJumlah,
      remove,
      clear,
    }),
    [items, jasa, add, toggleJasa, setJumlah, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
