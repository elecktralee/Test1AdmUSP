import { projectId, publicAnonKey } from "/utils/supabase/info";
import { storage, STORAGE_KEYS } from "./storage";

const BASE = `https://${projectId}.supabase.co/functions/v1/make-server-ba772e44`;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${publicAnonKey}`,
      ...(path.startsWith("/admin/") && storage.get<string>(STORAGE_KEYS.ADMIN_TOKEN)
        ? { "x-admin-token": storage.get<string>(STORAGE_KEYS.ADMIN_TOKEN) as string }
        : {}),
      ...(options.headers || {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data as T;
}

// ─── Admin API ───────────────────────────────────────────────────────────────

export const adminApi = {
  login: (username: string, password: string) =>
    request<{ success: boolean; token: string }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  metrics: () =>
    request<any>("/admin/metrics"),

  contacts: () =>
    request<any[]>("/admin/contacts"),
  respostasLivres: () =>
    request<any[]>("/admin/respostas-livres"),

  participants: () =>
    request<any[]>("/admin/participants"),

  sociodemographic: () =>
    request<any[]>("/admin/sociodemographic"),

  css33: () =>
    request<any[]>("/admin/css33"),

  gse: () =>
    request<any[]>("/admin/gse"),

  gad7: () =>
    request<any[]>("/admin/gad7"),

  igtSummary: () =>
    request<any[]>("/admin/igt-summary"),

  findCode: (code: string) =>
    request<{ success: boolean; matches: any[] }>("/admin/find-code", {
      method: "POST",
      body: JSON.stringify({ code }),
    }),

  igtTrials: (participantId?: string) =>
    request<any[]>(`/admin/igt-trials${participantId ? `?participant=${participantId}` : ""}`),

  analytics: () =>
    request<any>("/admin/analytics"),

  // ── DELETE participant (uso exclusivo para limpeza de testes em fase piloto) ──
  deleteParticipant: (participantId: string) =>
    request<{ success: boolean }>(`/admin/participants/${participantId}`, {
      method: "DELETE",
    }),
};
