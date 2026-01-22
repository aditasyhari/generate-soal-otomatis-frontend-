import { api } from "./client";
import type { BlueprintConfig, BlueprintDto } from "./types";

/**
 * POST /v1/blueprints
 */
export async function createBlueprint(payload: {
  documentId: string;
  title: string;
  total: number;
  mcqCount: number;
  essayCount: number;
  cognitive: { HOTS: number; LOTS: number; MOTS: number };
  difficulty: { EASY: number; MEDIUM: number; HARD: number };
  topKContext: number;
}) {
  const { data } = await api.post("/blueprints", payload);
  return data;
}

/**
 * POST /v1/blueprints/:id/build
 */
export async function buildBlueprint(id: string) {
  const { data } = await api.post(`/blueprints/${id}/build`);
  return data;
}

/**
 * GET /v1/blueprints/:id
 */
export async function getBlueprint(id: string) {
  const { data } = await api.get<BlueprintDto>(`/blueprints/${id}`);
  return data;
}