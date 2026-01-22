import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function StatusBadge({ status }: { status: string }) {
  const s = (status || "").toUpperCase();

  const cls =
    s === "INDEXED" || s === "COMPLETED"
      ? "bg-emerald-500/15 text-emerald-700 border-emerald-500/20"
      : s === "FAILED"
      ? "bg-red-500/15 text-red-700 border-red-500/20"
      : s === "PARSING" || s === "INDEXING" || s === "RUNNING" || s === "PENDING"
      ? "bg-amber-500/15 text-amber-700 border-amber-500/20"
      : "bg-muted text-muted-foreground border-border";

  return (
    <Badge variant="outline" className={cn("rounded-lg px-2 py-1", cls)}>
      {s}
    </Badge>
  );
}