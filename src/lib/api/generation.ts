import { api } from "./client";
import type { GenerationRunDto, QuestionDto } from "./types";

export async function startRun(blueprintId: string) {
  const { data } = await api.post<GenerationRunDto>(`/generation/blueprints/${blueprintId}/run`);
  return data;
}

export async function getRun(runId: string) {
  const { data } = await api.get<GenerationRunDto>(`/generation/runs/${runId}`);
  return data;
}

export async function getRunQuestions(runId: string) {
  const { data } = await api.get<QuestionDto[]>(`/generation/runs/${runId}/questions`);
  return data;
}