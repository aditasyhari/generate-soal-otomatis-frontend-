import { cn } from "@/lib/utils";

const steps = ["UPLOADED", "PARSED", "INDEXED", "BLUEPRINT", "RUN"];

function progressFromStatus(status: string) {
  const s = (status || "").toUpperCase();
  if (s === "UPLOADED") return 0;
  if (s === "PARSING") return 10;
  if (s === "PARSED") return 25;
  if (s === "INDEXING") return 60;
  if (s === "INDEXED") return 100;
  if (s === "FAILED") return 0;
  return 0;
}

export default function PipelineStepper({
  documentStatus,
  hasBlueprint,
  hasRun,
}: {
  documentStatus: string;
  hasBlueprint: boolean;
  hasRun: boolean;
}) {
  const pct = progressFromStatus(documentStatus);
  const activeIdx =
    documentStatus === "INDEXED"
      ? 2
      : documentStatus === "PARSED"
      ? 1
      : 0;

  const idx = hasRun ? 4 : hasBlueprint ? 3 : activeIdx;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Pipeline</span>
        <span>{pct}%</span>
      </div>

      <div className="flex items-center gap-2">
        {steps.map((label, i) => {
          const done = i < idx;
          const cur = i === idx;
          return (
            <div key={label} className="flex items-center gap-2">
              <div
                className={cn(
                  "h-2.5 w-2.5 rounded-full border",
                  done && "bg-primary border-primary",
                  cur && "bg-primary/40 border-primary",
                  !done && !cur && "bg-background border-border",
                )}
              />
              <div
                className={cn(
                  "text-xs",
                  done && "text-foreground",
                  cur && "text-foreground",
                  !done && !cur && "text-muted-foreground",
                )}
              >
                {label}
              </div>
              {i !== steps.length - 1 && <div className="h-px w-8 bg-border" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}