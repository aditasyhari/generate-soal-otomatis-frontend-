"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getRun, getRunQuestions } from "@/lib/api/generation";
import StatusBadge from "@/components/StatusBadge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export default function RunDetailPage() {
  const { id } = useParams<{ id: string }>();

  const runQ = useQuery({
    queryKey: ["run", id],
    queryFn: () => getRun(id),
    refetchInterval: (q) => {
      const s = q.state.data?.status;
      return s === "RUNNING" || s === "PENDING" ? 1500 : false;
    },
  });

  const qsQ = useQuery({
    queryKey: ["runQuestions", id],
    queryFn: () => getRunQuestions(id),
    enabled: !!runQ.data,
    refetchInterval: () => (runQ.data?.status === "RUNNING" ? 2000 : false),
  });

  const run = runQ.data;
  if (!run) return <div className="text-sm text-muted-foreground">Loading...</div>;

  const done = run.doneItems + run.failedItems;
  const pct = run.totalItems ? Math.round((done / run.totalItems) * 100) : 0;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            Run <span className="text-muted-foreground font-normal text-sm">{run.id}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <StatusBadge status={run.status} />
            <span className="text-sm text-muted-foreground">
              done {run.doneItems}/{run.totalItems} • failed {run.failedItems} • {pct}%
            </span>
          </div>

          <Progress value={pct} />
          <div className="text-xs text-muted-foreground">
            updated {new Date(run.updatedAt).toLocaleString()}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Questions</CardTitle>
        </CardHeader>
        <CardContent>
          {qsQ.isLoading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : (qsQ.data?.length ?? 0) === 0 ? (
            <div className="text-sm text-muted-foreground">Belum ada soal.</div>
          ) : (
            <Accordion type="multiple" className="w-full">
              {qsQ.data!.map((q: any) => (
                <AccordionItem key={q.id} value={q.id}>
                  <AccordionTrigger>
                    <div className="flex w-full items-center justify-between gap-3">
                      <div className="text-left">
                        <div className="text-sm font-medium line-clamp-1">{q.stem}</div>
                        <div className="text-xs text-muted-foreground">
                          [{q.type}] {q.cognitive} • {q.difficulty}
                        </div>
                      </div>
                      <div className="text-xs text-muted-foreground">{q.id.slice(-6)}</div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="space-y-3">
                    {q.type === "MCQ" ? (
                      <ul className="list-disc pl-5 text-sm">
                        {(q.options ?? []).map((o: string, i: number) => (
                          <li key={i}>{o}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-sm">
                        <div><b>Expected:</b> {q.expectedAnswer?.ringkas ?? "-"}</div>
                        <div className="mt-1"><b>Keyword groups:</b> {Array.isArray(q.keywordGroups) ? q.keywordGroups.length : "-"}</div>
                      </div>
                    )}

                    <div className="text-sm">
                      <b>Pembahasan:</b> {q.explanation}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}