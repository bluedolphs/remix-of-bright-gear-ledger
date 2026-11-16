import { cn } from "@/lib/utils";

export function IdChip({ id, ink, className }: { id: string | null | undefined; ink?: boolean; className?: string }) {
  if (!id) return null;
  return (
    <span className={cn("id-chip", ink && "id-chip-ink", className)} title="ID di database">
      {id}
    </span>
  );
}
