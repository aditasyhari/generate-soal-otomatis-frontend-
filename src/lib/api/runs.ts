import { api } from "./client";
import type { GenerationRunDto } from "./types";

export async function getRun(id: string) {
  const { data } = await api.get<GenerationRunDto>(`/runs/${id}`);
  return data;
}