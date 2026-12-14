import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LAPORAN } from "@/lib/laporan";
import { ID_FORMAT, buatId, idValid } from "@/lib/id-format";

const sql = readFileSync(resolve(__dirname, "../../db/prototype_database.sql"), "utf8");
const rapikan = (s: string) => s.replace(/\s+/g, " ").trim();

describe("Query laporan di aplikasi sama dengan view di database", () => {
  for (const l of LAPORAN) {
    it(`${l.kode} ${l.view}`, () => {
      expect(rapikan(sql)).toContain(rapikan(`CREATE VIEW public.${l.view} AS ${l.sql}`));
    });
  }

  it("ada 9 query laporan", () => {
    expect(LAPORAN).toHaveLength(9);
  });
});

describe("Format ID sama dengan database", () => {
  it("contoh ID sesuai format", () => {
    expect(buatId("produk", 1)).toBe("PRD001");
    expect(buatId("penjualan", 21)).toBe("PJL0021");
    expect(buatId("kategori", 8)).toBe("KTG08");
    expect(buatId("jasa_instalasi", 1)).toBe("JSI001");
    expect(idValid("pelanggan", "PLG015")).toBe(true);
    expect(idValid("pelanggan", "PRD015")).toBe(false);
  });

  const otomatis = ["produk", "pelanggan", "penjualan", "detail_penjualan", "pembelian", "detail_pembelian"] as const;
  for (const t of otomatis) {
    it(`DEFAULT ID ${t} memakai prefix & digit yang sama`, () => {
      const f = ID_FORMAT[t];
      expect(sql).toContain(`('${f.prefix}' || lpad(nextval('public.seq_${t}')::text, ${f.digits}, '0'))`);
    });
  }

  for (const [t, f] of Object.entries(ID_FORMAT)) {
    it(`data contoh ${t} memakai ID ${f.contoh}`, () => {
      expect(sql).toContain(`'${f.contoh}'`);
    });
  }
});
