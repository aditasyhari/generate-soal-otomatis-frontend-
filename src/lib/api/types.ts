export type DocumentStatus =
  | "UPLOADED"
  | "PARSING"
  | "PARSED"
  | "INDEXING"
  | "INDEXED"
  | "FAILED";

export type DocumentDto = {
  id: string;
  filename: string;
  mimeType: string;
  status: DocumentStatus;
  qualityScore?: number | null;
  createdAt: string;
  updatedAt: string;
  pagesCount?: number | null;
  chunksCount?: number | null;
  errorMessage?: string | null;
};

export type GenerationRunDto = {
  id: string;
  blueprintId: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
  totalItems: number;
  doneItems: number;
  failedItems: number;
  createdAt: string;
  updatedAt: string;
};

export type QuestionDto = {
  id: string;
  runId: string;
  blueprintItemId: string;
  type: "MCQ" | "ESSAY";
  cognitive: "LOTS" | "MOTS" | "HOTS";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  stem: string;
  options?: string[] | null;
  answerKey?: "A" | "B" | "C" | "D" | "E" | null;
  explanation: string;
  expectedAnswer?: any | null;
  keywordGroups?: any | null;
  rubric?: any | null;
  sourceChunkIds?: string[] | null;
};

export type BlueprintConfig = {
  total: number;
  mcqCount: number;
  essayCount: number;
  cognitive: { HOTS: number; LOTS: number; MOTS: number };
  difficulty: { EASY: number; MEDIUM: number; HARD: number };
  topKContext: number;
};

export type BlueprintDto = {
  id: string;
  documentId: string;
  name?: string | null;
  config: BlueprintConfig;
  createdAt: string;
  updatedAt: string;
  itemsCount?: number | null;
};

export type BlueprintItemDto = {
  id: string;
  blueprintId: string;
  no: number;
  type: "MCQ" | "ESSAY";
  cognitive: "LOTS" | "MOTS" | "HOTS";
  difficulty: "EASY" | "MEDIUM" | "HARD";
  objective?: string | null;
  sourceChunkIds?: string[] | null;
  createdAt: string;
};