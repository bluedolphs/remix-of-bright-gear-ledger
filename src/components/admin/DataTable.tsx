import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

export type Kolom<T> = {
  key: string;
  label: string;
  render?: (row: T) => ReactNode;
  align?: "right";
};

export function DataTable<T extends Record<string, unknown>>({
  rows,
  kolom,
  loading,
  rowKey,
  kosong = "Belum ada data.",
}: {
  rows: T[] | undefined;
  kolom: Kolom<T>[];
  loading?: boolean;
  rowKey: (row: T, i: number) => string;
  kosong?: string;
}) {
  return (
    <div className="surface-card overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {kolom.map((k) => (
              <TableHead key={k.key} className={k.align === "right" ? "text-right font-mono text-xs" : "font-mono text-xs"}>
                {k.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading &&
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                {kolom.map((k) => (
                  <TableCell key={k.key}><Skeleton className="h-4 w-full" /></TableCell>
                ))}
              </TableRow>
            ))}
          {!loading && rows?.length === 0 && (
            <TableRow><TableCell colSpan={kolom.length} className="py-10 text-center text-muted-foreground">{kosong}</TableCell></TableRow>
          )}
          {!loading &&
            rows?.map((r, i) => (
              <TableRow key={rowKey(r, i)}>
                {kolom.map((k) => (
                  <TableCell key={k.key} className={k.align === "right" ? "text-right tabular-nums" : undefined}>
                    {k.render ? k.render(r) : String(r[k.key] ?? "-")}
                  </TableCell>
                ))}
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
