import { queryOptions } from "@tanstack/react-query";
import { ambilCabang, ambilKatalog, ambilKategori, ambilMerek, ambilProdukDetail } from "@/lib/katalog.functions";

export const katalogQuery = queryOptions({ queryKey: ["v_katalog_produk"], queryFn: () => ambilKatalog() });

export const kategoriQuery = queryOptions({ queryKey: ["kategori-publik"], queryFn: () => ambilKategori() });

export const merekQuery = queryOptions({ queryKey: ["merek-publik"], queryFn: () => ambilMerek() });

export const cabangQuery = queryOptions({ queryKey: ["cabang-publik"], queryFn: () => ambilCabang() });

export const produkDetailQuery = (id: string) =>
  queryOptions({ queryKey: ["produk", id], queryFn: () => ambilProdukDetail({ data: { id } }) });
