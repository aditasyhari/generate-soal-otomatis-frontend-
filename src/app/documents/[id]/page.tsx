"use client";

import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDocument, parseDocument, indexDocument, getDocumentPages, getDocumentChunks } from "@/lib/api/documents";
import { createBlueprint, buildBlueprint } from "@/lib/api/blueprints";
import PipelineStepper from "@/components/PipelineStepper";
import StatusBadge from "@/components/StatusBadge";
import BlueprintBuilder from "@/components/BlueprintBuilder";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { FileText, Wand2, Layers, BookOpenCheck } from "lucide-react";

export default function DocumentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const qc = useQueryClient();

  const docQ = useQuery({
    queryKey: ["document", id],
    queryFn: () => getDocument(id),
    refetchInterval: (q) => {
      const s = q.state.data?.status;
      return s === "PARSING" || s === "INDEXING" ? 1500 : false;
    },
  });

  const parseM = useMutation({
    mutationFn: () => parseDocument(id),
    onSuccess: () => {
      toast.message("Parse queued");
      qc.invalidateQueries({ queryKey: ["document", id] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Parse gagal"),
  });

  const indexM = useMutation({
    mutationFn: () => indexDocument(id),
    onSuccess: () => {
      toast.message("Index queued");
      qc.invalidateQueries({ queryKey: ["document", id] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Index gagal"),
  });

  const pagesQ = useQuery({
    queryKey: ["documentPages", id],
    queryFn: () => getDocumentPages(id),
    enabled: !!docQ.data,
  });

  const chunksQ = useQuery({
    queryKey: ["documentChunks", id],
    queryFn: () => getDocumentChunks(id),
    enabled: !!docQ.data,
  });

  const createBpM = useMutation({
    mutationFn: (payload: any) => createBlueprint(payload),
  });

  const buildBpM = useMutation({
    mutationFn: (bpId: string) => buildBlueprint(bpId),
  });

  const d = docQ.data;
  if (!d) return <div className="text-sm text-muted-foreground">Loading...</div>;

  const canParse = d.status === "UPLOADED" || d.status === "FAILED";
  const canIndex = d.status === "PARSED" || d.status === "FAILED";
  const canBlueprint = d.status === "INDEXED";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <h1 className="text-xl font-semibold">{d.filename}</h1>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={d.status} />
            <span className="text-sm text-muted-foreground">
              quality: {d.qualityScore ?? "-"} • updated {new Date(d.updatedAt).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={!canParse || parseM.isPending || d.status === "PARSING"}
            onClick={() => parseM.mutate()}
          >
            <Wand2 className="h-4 w-4 mr-2" />
            Parse
          </Button>
          <Button
            disabled={!canIndex || indexM.isPending || d.status === "INDEXING"}
            onClick={() => indexM.mutate()}
          >
            <Layers className="h-4 w-4 mr-2" />
            Index
          </Button>
        </div>
      </div>

      {d.errorMessage ? (
        <Alert variant="destructive">
          <AlertTitle>Document Error</AlertTitle>
          <AlertDescription>{d.errorMessage}</AlertDescription>
        </Alert>
      ) : null}

      {/* Pipeline */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pipeline Status</CardTitle>
        </CardHeader>
        <CardContent>
          <PipelineStepper documentStatus={d.status} hasBlueprint={false} hasRun={false} />
          <div className="mt-3 text-xs text-muted-foreground">
            Status akan auto-refresh saat PARSING/INDEXING.
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <BookOpenCheck className="h-4 w-4" />
            Preview (Pages / Chunks)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="chunks">
            <TabsList>
              <TabsTrigger value="chunks">Chunks</TabsTrigger>
              <TabsTrigger value="pages">Pages</TabsTrigger>
            </TabsList>

            <TabsContent value="chunks" className="mt-4">
              <ScrollArea className="h-[320px] rounded-xl border p-3">
                <pre className="text-xs whitespace-pre-wrap">
                  {chunksQ.isLoading ? "Loading..." : JSON.stringify(chunksQ.data ?? [], null, 2)}
                </pre>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="pages" className="mt-4">
              <ScrollArea className="h-[320px] rounded-xl border p-3">
                <pre className="text-xs whitespace-pre-wrap">
                  {pagesQ.isLoading ? "Loading..." : JSON.stringify(pagesQ.data ?? [], null, 2)}
                </pre>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Blueprint builder */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Blueprint Builder</CardTitle>
        </CardHeader>
        <CardContent>
          {!canBlueprint ? (
            <div className="text-sm text-muted-foreground">
              Dokumen harus <b>INDEXED</b> dulu sebelum buat blueprint.
            </div>
          ) : (
            <BlueprintBuilder
                submitting={createBpM.isPending || buildBpM.isPending}
                onSubmit={async (payload) => {
                    const bp = await createBpM.mutateAsync({
                    documentId: d.id,
                    ...payload,
                    });

                    toast.success("Blueprint dibuat");

                    await buildBpM.mutateAsync(bp.id);
                    toast.success("Blueprint built");

                    window.location.href = `/blueprints/${bp.id}`;
                }}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}