import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const frontend = readFileSync(resolve(__dirname, "../lib/pesanan.ts"), "utf8");
const keranjang = readFileSync(resolve(__dirname, "../routes/keranjang.tsx"), "utf8");
const konfirmasi = readFileSync(resolve(__dirname, "../routes/pesanan.$id.tsx"), "utf8");
const sql = readFileSync(
  resolve(__dirname, "../../drizzle/migrations/0002_checkout_langsung_dengan_rls_tamu.sql"),
  "utf8",
);
const triggerSql = readFileSync(
  resolve(__dirname, "../../drizzle/migrations/0003_batasi_pemanggilan_trigger_penjualan.sql"),
  "utf8",
);
const jasaSql = readFileSync(
  resolve(__dirname, "../../drizzle/migrations/0004_tambahkan_jasa_instalasi_pesanan.sql"),
  "utf8",
);

describe("Checkout static SPA", () => {
  it("tidak memakai server function atau service role key", () => {
    for (const source of [frontend, keranjang, konfirmasi]) {
      expect(source).not.toContain("createServerFn");
      expect(source).not.toContain("useServerFn");
      expect(source).not.toContain("client.server");
      expect(source).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
    }
    expect(existsSync(resolve(__dirname, "../lib/toko.functions.ts"))).toBe(false);
  });

  it("menulis pelanggan, penjualan, dan detail langsung melalui Supabase client", () => {
    expect(frontend).toContain('from("pelanggan")');
    expect(frontend).toContain('from("penjualan")');
    expect(frontend).toContain('from("detail_penjualan")');
    expect(frontend).toContain('from("penjualan_jasa")');
    expect(frontend.match(/\.insert\(/g)).toHaveLength(4);
  });

  it("RLS mengizinkan insert dan select pesanan dengan token checkout", () => {
    for (const policy of [
      "Checkout membuat pelanggan",
      "Checkout membuat pesanan online",
      "Checkout membuat detail pesanan",
      "Checkout membaca ID pelanggan",
      "Checkout membaca pesanan sendiri",
      "Checkout membaca detail pesanan sendiri",
    ]) {
      expect(sql).toContain(`CREATE POLICY "${policy}"`);
    }
    expect(sql).toContain("checkout_token = (select public.checkout_header('x-checkout-token'))");
  });

  it("jasa instalasi tersimpan dengan token checkout dan tidak menjadi detail barang", () => {
    expect(frontend).toContain('from("penjualan_jasa")');
    expect(frontend).toContain('status: "Dipesan"');
    expect(frontend).not.toContain("total_instalasi");
    expect(jasaSql).toContain('CREATE POLICY "Checkout memilih jasa pesanan"');
    expect(jasaSql).toContain('CREATE POLICY "Checkout membaca jasa pesanan sendiri"');
    expect(jasaSql).toContain("pj.checkout_token = (select public.checkout_header('x-checkout-token'))");
  });

  it("trigger stok tidak dapat dipanggil langsung sebagai API publik", () => {
    expect(triggerSql).toContain(
      "REVOKE ALL ON FUNCTION public.fn_detail_penjualan_masuk() FROM PUBLIC, anon, authenticated",
    );
  });
});
