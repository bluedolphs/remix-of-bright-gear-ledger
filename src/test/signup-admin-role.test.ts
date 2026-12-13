import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  resolve(__dirname, "../../drizzle/migrations/0001_admin_untuk_pendaftaran_email.sql"),
  "utf8",
);
const rapikan = (s: string) => s.replace(/\s+/g, " ").trim();

describe("Peran otomatis saat pendaftaran", () => {
  it("pendaftaran email dan kata sandi mendapat role admin", () => {
    expect(rapikan(sql)).toContain(
      "WHEN NEW.raw_app_meta_data->>'provider' = 'email' THEN 'admin'::public.app_role",
    );
  });

  it("provider selain email tetap mendapat role user", () => {
    expect(rapikan(sql)).toContain("ELSE 'user'::public.app_role");
  });

  it("trigger berjalan setiap ada pengguna baru", () => {
    expect(rapikan(sql)).toContain(
      "CREATE TRIGGER on_auth_user_created_assign_role AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role()",
    );
  });
});
