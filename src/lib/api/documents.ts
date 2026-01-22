import { api } from "./client";
import type { DocumentDto } from "./types";

export async function uploadDocument(payload: {
  file: File;
  title: string;
  subject?: string;
  grade?: string;
  language?: string;
}) {
  const fd = new FormData();
  fd.append("file", payload.file);
  fd.append("title", payload.title);

  if (payload.subject) fd.append("subject", payload.subject);
  if (payload.grade) fd.append("grade", payload.grade);
  if (payload.language) fd.append("language", payload.language);

  const { data } = await api.post<DocumentDto>("/documents/upload", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return data;
}

export async function getDocument(id: string) {
  const { data } = await api.get<DocumentDto>(`/documents/${id}`);
  return data;
}

export async function parseDocument(id: string) {
  const { data } = await api.post(`/documents/${id}/parse`);
  return data;
}

export async function indexDocument(id: string) {
  const { data } = await api.post(`/documents/${id}/index`);
  return data;
}

export async function getDocumentPages(id: string) {
  const { data } = await api.get(`/documents/${id}/pages`);
  return data;
}

export async function getDocumentChunks(id: string) {
  const { data } = await api.get(`/documents/${id}/chunks`);
  return data;
}