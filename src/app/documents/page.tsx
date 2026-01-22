"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { uploadDocument } from "@/lib/api/documents";
import { toast } from "sonner";
import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { FileUp, History, X } from "lucide-react";

type Recent = { id: string; filename: string; ts: number };
const RECENT_KEY = "recent_documents_v1";

function stripExt(name: string) {
  const n = name ?? "";
  const idx = n.lastIndexOf(".");
  return idx > 0 ? n.slice(0, idx) : n;
}

export default function DocumentsPage() {
  const [file, setFile] = useState<File | null>(null);

  // form fields
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [language, setLanguage] = useState("id");

  // recent list (local)
  const [recent, setRecent] = useState<Recent[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      const arr = raw ? (JSON.parse(raw) as Recent[]) : [];
      setRecent(Array.isArray(arr) ? arr.slice(0, 8) : []);
    } catch {}
  }, []);

  const saveRecent = (doc: { id: string; filename: string }) => {
    const next: Recent[] = [
      { id: doc.id, filename: doc.filename, ts: Date.now() },
      ...recent.filter((r) => r.id !== doc.id),
    ].slice(0, 8);

    setRecent(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  };

  // mutation
  const uploadM = useMutation({
    mutationFn: uploadDocument,
    onSuccess: (doc) => {
      toast.success("Upload berhasil");
      saveRecent({ id: doc.id, filename: doc.filename });
      window.location.href = `/documents/${doc.id}`;
    },
    onError: (e: any) => toast.error(e?.message ?? "Upload gagal"),
  });

  const canSubmit = !!file && title.trim().length >= 3 && !uploadM.isPending;

  const selectedInfo = useMemo(() => {
    if (!file) return null;
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    return { name: file.name, sizeMb, type: file.type || "unknown" };
  }, [file]);

  const onPickFile = (f: File | null) => {
    setFile(f);
    if (f) {
      // auto set title dari nama file (tanpa ext) kalau title masih kosong
      setTitle((prev) => (prev?.trim() ? prev : stripExt(f.name)));
    } else {
      setTitle("");
      setSubject("");
      setGrade("");
      setLanguage("id");
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-3">
      {/* Upload Card */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileUp className="h-5 w-5" />
            Upload Document
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* File picker */}
          <div className="rounded-2xl border bg-muted/30 p-4">
            <div className="text-sm text-muted-foreground">
              Pilih file dulu, isi metadata, lalu klik <b>Upload</b>.
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  onPickFile(f);
                  e.currentTarget.value = "";
                }}
              />
              {file ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => onPickFile(null)}
                >
                  <X className="h-4 w-4 mr-2" />
                  Clear
                </Button>
              ) : null}
            </div>

            {selectedInfo ? (
              <div className="mt-3 text-xs text-muted-foreground">
                <div>
                  <b>Selected:</b> {selectedInfo.name}
                </div>
                <div>
                  {selectedInfo.type} • {selectedInfo.sizeMb} MB
                </div>
              </div>
            ) : (
              <div className="mt-3 text-xs text-muted-foreground">
                Belum ada file dipilih.
              </div>
            )}
          </div>

          {/* Form fields muncul setelah file dipilih */}
          {file ? (
            <div className="rounded-2xl border p-4 space-y-4">
              <div className="text-sm font-semibold">Metadata</div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-sm font-medium">Title *</span>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: KIMIA SMA #2"
                  />
                  <span className="text-xs text-muted-foreground">
                    Otomatis dari nama file, boleh kamu edit.
                  </span>
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium">Language</span>
                  <Input
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    placeholder="id / en"
                  />
                </label>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <label className="grid gap-1">
                  <span className="text-sm font-medium">Subject</span>
                  <Input
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Contoh: Kimia"
                  />
                </label>

                <label className="grid gap-1">
                  <span className="text-sm font-medium">Grade</span>
                  <Input
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    placeholder="Contoh: SMA Kelas 12"
                  />
                </label>
              </div>

              <Separator />

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-xs text-muted-foreground">
                  Setelah upload sukses, kamu akan diarahkan ke halaman dokumen untuk Parse/Index.
                </div>
                <Button
                  disabled={!canSubmit}
                  onClick={() =>
                    uploadM.mutate({
                      file,
                      title: title.trim(),
                      subject: subject.trim() || undefined,
                      grade: grade.trim() || undefined,
                      language: language.trim() || undefined,
                    })
                  }
                >
                  {uploadM.isPending ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Recent Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            Recent
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {recent.length === 0 ? (
            <div className="text-sm text-muted-foreground">Belum ada.</div>
          ) : (
            recent.map((r) => (
              <Link
                key={r.id}
                href={`/documents/${r.id}`}
                className="block rounded-xl border p-3 hover:bg-muted/40 transition"
              >
                <div className="text-sm font-medium line-clamp-1">{r.filename}</div>
                <div className="text-xs text-muted-foreground">{new Date(r.ts).toLocaleString()}</div>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}