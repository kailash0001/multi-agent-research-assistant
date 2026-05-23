import { User, ResearchSession, Report, AgentLog } from './types';

const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";

function getHeaders() {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorDetail = "API Request Failed";
    try {
      const errorJson = await response.json();
      errorDetail = errorJson.detail || errorDetail;
    } catch (e) {}
    throw new Error(errorDetail);
  }

  return response.json() as Promise<T>;
}

export const authApi = {
  async register(email: string, password: string): Promise<User> {
    return apiRequest<User>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },

  async login(email: string, password: string): Promise<{ access_token: string }> {
    const res = await apiRequest<{ access_token: string }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem("token", res.access_token);
    return res;
  },

  logout() {
    localStorage.removeItem("token");
  },

  async getMe(): Promise<User> {
    return apiRequest<User>("/api/auth/me");
  },
};

export const researchApi = {
  async start(query: string, depth: 'fast' | 'deep'): Promise<ResearchSession> {
    return apiRequest<ResearchSession>("/api/research/start", {
      method: "POST",
      body: JSON.stringify({ query, depth }),
    });
  },

  async getSessions(): Promise<ResearchSession[]> {
    return apiRequest<ResearchSession[]>("/api/research/sessions");
  },

  async getStatus(sessionId: string): Promise<ResearchSession> {
    return apiRequest<ResearchSession>(`/api/research/status/${sessionId}`);
  },

  async getReport(sessionId: string): Promise<Report> {
    return apiRequest<Report>(`/api/research/report/${sessionId}`);
  },

  async getLogs(sessionId: string): Promise<AgentLog[]> {
    return apiRequest<AgentLog[]>(`/api/agents/logs/${sessionId}`);
  },

  getExportPdfUrl(sessionId: string): string {
    return `${BASE_URL}/api/research/export/${sessionId}`;
  }
};
