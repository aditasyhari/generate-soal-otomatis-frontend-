"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getBlueprint, buildBlueprint } from "@/lib/api/blueprints";
import { startRun } from "@/lib/api/generation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Hammer, Play } from "lucide-react";

export default function BlueprintDetailPage() {
  const { id } = useParams<{ id: string }>();

  const bpQ = useQuery({
    queryKey: ["blueprint", id],
    queryFn: () => getBlueprint(id),
  });

  const buildM = useMutation({
    mutationFn: () => buildBlueprint(id),
    onSuccess: () => {
      toast.success("Blueprint built");
      bpQ.refetch();
    },
    onError: (e: any) => toast.error(e?.message ?? "Build gagal"),
  });

  const runM = useMutation({
    mutationFn: () => startRun(id),
    onSuccess: (run) => {
      toast.success("Run dimulai");
      window.location.href = `/runs/${run.id}`;
    },
    onError: (e: any) => toast.error(e?.message ?? "Start run gagal"),
  });

  const bp = bpQ.data;
  if (!bp) return <div className="text-sm text-muted-foreground">Loading...</div>;

  const itemsCount = (bp as any).itemsCount ?? null;
  const isBuilt = typeof itemsCount === "number" ? itemsCount > 0 : true; // fallback

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{bp.name ?? "Blueprint"}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="text-sm text-muted-foreground">
            total {bp.config.total} • mcq {bp.config.mcqCount} • essay {bp.config.essayCount} • topK {bp.config.topKContext}
            <div className="mt-1 text-xs">
              HOTS {bp.config.cognitive.HOTS} / LOTS {bp.config.cognitive.LOTS} / MOTS {bp.config.cognitive.MOTS} •
              EASY {bp.config.difficulty.EASY} / MED {bp.config.difficulty.MEDIUM} / HARD {bp.config.difficulty.HARD}
            </div>
            <div className="mt-1 text-xs">items: {itemsCount ?? "-"}</div>
          </div>

          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => buildM.mutate()} disabled={buildM.isPending}>
              <Hammer className="h-4 w-4 mr-2" />
              Build
            </Button>
            <Button onClick={() => runM.mutate()} disabled={!isBuilt || runM.isPending}>
              <Play className="h-4 w-4 mr-2" />
              Start Run
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}