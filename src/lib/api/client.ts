import axios from "axios";

function joinUrl(base: string, path: string) {
  if (!base) return path;
  return `${base.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}

export const api = axios.create({
  baseURL: joinUrl(process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3003", "/v1"),
});

// optional auth
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});