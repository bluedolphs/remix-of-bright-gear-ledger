export function formatRupiah(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return "Rp" + new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(n);
}

export function formatTanggal(value: string | null | undefined, withTime = false): string {
  if (!value) return "-";
  const d = new Date(value);
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function formatAngka(value: number | string | null | undefined): string {
  return new Intl.NumberFormat("id-ID").format(Number(value ?? 0));
}
