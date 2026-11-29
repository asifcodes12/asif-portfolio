// Client for the Python FastAPI backend (backend/ in the repo).
// Default base is the local backend; the owner can change it in Edit Mode.
// Every call fails fast (2.5s) so the page falls back to built-in data
// instead of hanging. The agent question gets 30s because AI calls are slow.
// No API key lives in this code — the backend holds GROQ_API_KEY itself.

import type { Project, SkillGroup } from './data';

export const DEFAULT_API_BASE = 'http://127.0.0.1:8000';
const API_BASE_KEY = 'asif-portfolio-api-base';

export function getApiBase(): string {
  try {
    return localStorage.getItem(API_BASE_KEY) || DEFAULT_API_BASE;
  } catch {
    return DEFAULT_API_BASE;
  }
}

export function setApiBase(url: string): void {
  try {
    localStorage.setItem(API_BASE_KEY, url.trim());
  } catch {
    // storage unavailable — keep using the default
  }
}

async function fetchJson<T>(path: string, timeoutMs: number): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`${getApiBase()}${path}`, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export interface PortfolioResponse {
  profile: {
    name: string;
    role: string;
    tagline: string;
    about: string;
    location: string;
    availability: string;
  };
  projects: Project[];
  skills: Record<string, string[]>;
  projects_count: number;
  skills_count: number;
}

export interface DashboardResponse {
  projects_count: number;
  messages_count: number;
  unread_messages: number;
  skills_count: number;
  activity_7d: unknown[];
}

export interface InboxMessage {
  id: number;
  name: string;
  contact: string;
  message: string;
  created_at: string;
  is_read: number;
}

export async function fetchPortfolio(): Promise<PortfolioResponse> {
  return fetchJson<PortfolioResponse>('/api/portfolio', 2500);
}

export async function fetchDashboard(): Promise<DashboardResponse> {
  return fetchJson<DashboardResponse>('/api/dashboard', 2500);
}

export async function fetchMessages(): Promise<{ messages: InboxMessage[]; count: number }> {
  return fetchJson<{ messages: InboxMessage[]; count: number }>('/api/messages', 2500);
}

export async function postMessage(data: {
  name: string;
  contact: string;
  message: string;
}): Promise<InboxMessage> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(`${getApiBase()}/api/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as InboxMessage;
  } finally {
    clearTimeout(timer);
  }
}

export interface AgentAnswer {
  answer: string;
  source: string;
}

export async function askAgent(question: string): Promise<AgentAnswer> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(`${getApiBase()}/api/agent/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as AgentAnswer;
  } finally {
    clearTimeout(timer);
  }
}

export async function askAgentDemo(question: string): Promise<AgentAnswer> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(`${getApiBase()}/api/agent/demo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as AgentAnswer;
  } finally {
    clearTimeout(timer);
  }
}

export function skillGroupsFromRecord(record: Record<string, string[]>): SkillGroup[] {
  return Object.entries(record).map(([group, skills]) => ({ group, skills }));
}
