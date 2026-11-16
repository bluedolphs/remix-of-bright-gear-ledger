import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const katalogQuery = queryOptions({
  queryKey: ["v_katalog_produk"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("v_katalog_produk")
      .select("*")
      .eq("status", "Aktif")
      .order("id_produk");
    if (error) throw error;
    return data;
  },
});

export const kategoriQuery = queryOptions({
  queryKey: ["kategori"],
  queryFn: async () => {
    const { data, error } = await supabase.from("kategori").select("*").order("id_kategori");
    if (error) throw error;
    return data;
  },
});

export const merekQuery = queryOptions({
  queryKey: ["merek"],
  queryFn: async () => {
    const { data, error } = await supabase.from("merek").select("*").order("id_merek");
    if (error) throw error;
    return data;
  },
});

export const cabangQuery = queryOptions({
  queryKey: ["cabang"],
  queryFn: async () => {
    const { data, error } = await supabase.from("cabang").select("*").order("id_cabang");
    if (error) throw error;
    return data;
  },
});

export const produkDetailQuery = (id: string) =>
  queryOptions({
    queryKey: ["produk", id],
    queryFn: async () => {
      const [{ data: produk, error }, { data: stok, error: e2 }] = await Promise.all([
        supabase
          .from("produk")
          .select("*, kategori(id_kategori, nama_kategori), merek(id_merek, nama_merek, negara_asal)")
          .eq("id_produk", id)
          .maybeSingle(),
        supabase.from("v_stok_per_cabang").select("*").eq("id_produk", id),
      ]);
      if (error) throw error;
      if (e2) throw e2;
      return { produk, stok: stok ?? [] };
    },
  });
