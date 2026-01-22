import { api } from "./client";
import type { QuestionDto } from "./types";

export async function listRunQuestions(runId: string) {
  const { data } = await api.get<QuestionDto[]>(`/runs/${runId}/questions`);
  return data;
}