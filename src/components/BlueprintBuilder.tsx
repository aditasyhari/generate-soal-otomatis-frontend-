"use client";

import * as z from "zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { BlueprintConfig } from "@/lib/api/types";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const LIMITS = {
  totalMin: 5,
  totalMax: 50,
  topKMin: 1,
  topKMax: 5,
};

const Schema = z
  .object({
    name: z.string().min(3, "Title wajib diisi (min 3 karakter)").max(80),

    total: z.number().int().min(LIMITS.totalMin).max(LIMITS.totalMax),
    mcqCount: z.number().int().min(0).max(LIMITS.totalMax),
    essayCount: z.number().int().min(0).max(LIMITS.totalMax),
    topKContext: z.number().int().min(LIMITS.topKMin).max(LIMITS.topKMax),

    cognitiveHOTS: z.number().int().min(0).max(LIMITS.totalMax),
    cognitiveLOTS: z.number().int().min(0).max(LIMITS.totalMax),
    cognitiveMOTS: z.number().int().min(0).max(LIMITS.totalMax),

    diffEASY: z.number().int().min(0).max(LIMITS.totalMax),
    diffMEDIUM: z.number().int().min(0).max(LIMITS.totalMax),
    diffHARD: z.number().int().min(0).max(LIMITS.totalMax),
  })
  .superRefine((v, ctx) => {
    if (v.mcqCount + v.essayCount !== v.total) {
      ctx.addIssue({
        code: "custom",
        path: ["mcqCount"],
        message: `mcqCount + essayCount harus = total (${v.total})`,
      });
    }
    if (v.cognitiveHOTS + v.cognitiveLOTS + v.cognitiveMOTS !== v.total) {
      ctx.addIssue({
        code: "custom",
        path: ["cognitiveHOTS"],
        message: `HOTS + LOTS + MOTS harus = total (${v.total})`,
      });
    }
    if (v.diffEASY + v.diffMEDIUM + v.diffHARD !== v.total) {
      ctx.addIssue({
        code: "custom",
        path: ["diffEASY"],
        message: `EASY + MEDIUM + HARD harus = total (${v.total})`,
      });
    }
  });

type FormValues = z.infer<typeof Schema>;

type Preset = {
  id: string;
  label: string;
  desc: string;
  config: BlueprintConfig;
};

// helper untuk bikin distribusi yang “aman” buat free-tier (topK kecil)
function presetConfig(total: number, mcq: number, topK = 2): BlueprintConfig {
  const essay = total - mcq;
  // default: lots & mots dominan, hots lebih sedikit
  const HOTS = Math.max(1, Math.round(total * 0.2));
  const LOTS = Math.round(total * 0.4);
  const MOTS = total - HOTS - LOTS;

  // difficulty: dominan medium, sedikit hard
  const HARD = Math.max(1, Math.round(total * 0.2));
  const EASY = Math.round(total * 0.3);
  const MEDIUM = total - HARD - EASY;

  return {
    total,
    mcqCount: mcq,
    essayCount: essay,
    topKContext: topK,
    cognitive: { HOTS, LOTS, MOTS },
    difficulty: { EASY, MEDIUM, HARD },
  };
}

export default function BlueprintBuilder(props: {
  defaultConfig?: BlueprintConfig;
  onSubmit: (payload: {
    title: string;
    total: number;
    mcqCount: number;
    essayCount: number;
    cognitive: { HOTS: number; LOTS: number; MOTS: number };
    difficulty: { EASY: number; MEDIUM: number; HARD: number };
    topKContext: number;
  }) => Promise<void>;

  submitting?: boolean;
}) {
  const defaultCfg: BlueprintConfig =
    props.defaultConfig ?? presetConfig(40, 30, 2);

  const presets: Preset[] = useMemo(
    () => [
      {
        id: "std-40",
        label: "Standar 40 (30 MCQ + 10 Essay)",
        desc: "Cocok untuk tes awal. topK=2 agar hemat token.",
        config: presetConfig(40, 30, 2),
      },
      {
        id: "lite-20",
        label: "Lite 20 (15 MCQ + 5 Essay)",
        desc: "Paling aman untuk uji pipeline & rate limit.",
        config: presetConfig(20, 15, 2),
      },
      {
        id: "mcq-only-20",
        label: "MCQ only 20",
        desc: "Cepat dan murah. Essay=0.",
        config: { ...presetConfig(20, 20, 2), essayCount: 0 },
      },
      {
        id: "exam-50",
        label: "Ujian 50 (40 MCQ + 10 Essay)",
        desc: "Lebih banyak soal. topK=2.",
        config: presetConfig(50, 40, 2),
      },
      {
        id: "hots-heavy-30",
        label: "HOTS heavy 30",
        desc: "Latihan HOTS. topK=2.",
        config: {
          ...presetConfig(30, 22, 2),
          cognitive: { HOTS: 14, LOTS: 8, MOTS: 8 },
        },
      },
      {
        id: "balanced-40-topk3",
        label: "Balanced 40 (topK=3)",
        desc: "Kualitas konteks lebih bagus, token lebih banyak.",
        config: presetConfig(40, 30, 3),
      },
    ],
    [],
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: {
      name: "",

      total: defaultCfg.total,
      mcqCount: defaultCfg.mcqCount,
      essayCount: defaultCfg.essayCount,
      topKContext: defaultCfg.topKContext,

      cognitiveHOTS: defaultCfg.cognitive.HOTS,
      cognitiveLOTS: defaultCfg.cognitive.LOTS,
      cognitiveMOTS: defaultCfg.cognitive.MOTS,

      diffEASY: defaultCfg.difficulty.EASY,
      diffMEDIUM: defaultCfg.difficulty.MEDIUM,
      diffHARD: defaultCfg.difficulty.HARD,
    },
    mode: "onChange",
  });

  const applyPreset = (cfg: BlueprintConfig) => {
    form.setValue("total", cfg.total, { shouldValidate: true });
    form.setValue("mcqCount", cfg.mcqCount, { shouldValidate: true });
    form.setValue("essayCount", cfg.essayCount, { shouldValidate: true });
    form.setValue("topKContext", cfg.topKContext, { shouldValidate: true });

    form.setValue("cognitiveHOTS", cfg.cognitive.HOTS, { shouldValidate: true });
    form.setValue("cognitiveLOTS", cfg.cognitive.LOTS, { shouldValidate: true });
    form.setValue("cognitiveMOTS", cfg.cognitive.MOTS, { shouldValidate: true });

    form.setValue("diffEASY", cfg.difficulty.EASY, { shouldValidate: true });
    form.setValue("diffMEDIUM", cfg.difficulty.MEDIUM, { shouldValidate: true });
    form.setValue("diffHARD", cfg.difficulty.HARD, { shouldValidate: true });

    toast.message("Preset diterapkan");
  };

  const submit = form.handleSubmit(async (v) => {
    const payload = {
        title: v.name.trim(),
        total: v.total,
        mcqCount: v.mcqCount,
        essayCount: v.essayCount,
        topKContext: v.topKContext,
        cognitive: { HOTS: v.cognitiveHOTS, LOTS: v.cognitiveLOTS, MOTS: v.cognitiveMOTS },
        difficulty: { EASY: v.diffEASY, MEDIUM: v.diffMEDIUM, HARD: v.diffHARD },
    };

    await props.onSubmit(payload);
  });

  const TextField = ({ label, name }: { label: string; name: "name" }) => (
    <label className="grid gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input className="rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-primary/30" {...form.register(name)} />
      <span className="text-xs text-red-600">{form.formState.errors[name]?.message as any}</span>
    </label>
  );

  const NumField = ({
    label,
    name,
    hint,
  }: {
    label: string;
    name: Exclude<keyof FormValues, "name">;
    hint?: string;
  }) => (
    <label className="grid gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        type="number"
        className="rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-primary/30"
        {...form.register(name, { valueAsNumber: true })}
      />
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
      <span className="text-xs text-red-600">{form.formState.errors[name]?.message as any}</span>
    </label>
  );

  return (
    <div className="space-y-4">
      {/* Preset */}
      <Card className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">Preset</div>
            <div className="text-xs text-muted-foreground">Klik preset untuk mengisi konfigurasi otomatis.</div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.config)}
              className={cn(
                "rounded-xl border px-3 py-2 text-left text-sm hover:bg-muted/50 transition",
              )}
              title={p.desc}
            >
              <div className="font-medium">{p.label}</div>
              <div className="text-xs text-muted-foreground line-clamp-1">{p.desc}</div>
            </button>
          ))}
        </div>
      </Card>

      {/* Form */}
      <form onSubmit={submit} className="rounded-2xl border p-4 space-y-4 bg-background">
        <div className="grid gap-3 md:grid-cols-2">
          <TextField label="Title *" name="name" />
          <NumField label="topKContext" name="topKContext" hint="Rekomendasi: 2 untuk hemat token (free tier)" />
        </div>

        <Separator />

        <div className="grid gap-3 md:grid-cols-3">
          <NumField label="Total" name="total" />
          <NumField label="MCQ" name="mcqCount" />
          <NumField label="Essay" name="essayCount" />
        </div>

        <div className="rounded-2xl bg-muted/30 p-4">
          <div className="text-sm font-semibold mb-2">Distribusi Kognitif</div>
          <div className="grid gap-3 md:grid-cols-3">
            <NumField label="HOTS" name="cognitiveHOTS" />
            <NumField label="LOTS" name="cognitiveLOTS" />
            <NumField label="MOTS" name="cognitiveMOTS" />
          </div>
        </div>

        <div className="rounded-2xl bg-muted/30 p-4">
          <div className="text-sm font-semibold mb-2">Distribusi Kesulitan</div>
          <div className="grid gap-3 md:grid-cols-3">
            <NumField label="EASY" name="diffEASY" />
            <NumField label="MEDIUM" name="diffMEDIUM" />
            <NumField label="HARD" name="diffHARD" />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full rounded-xl"
          disabled={props.submitting || !form.formState.isValid}
        >
          Buat Blueprint
        </Button>
      </form>
    </div>
  );
}