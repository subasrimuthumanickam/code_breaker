
import { Platform } from 'react-native';


const LAN_IP: string | null = null;
const HOST = LAN_IP ?? (Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000');
export const API_BASE_URL = `${HOST}/api/braintwist/level48`;

export interface Level48Data {
  id: number;
  question: string;
}

export interface CheckResult {
  correct: boolean;
  message: string;
}

export interface Level48HintResult {
  hint: string;
  hintsUsed: number;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      signal: ctrl.signal,
      ...init,
    });
  } catch (e) {
    throw new Error('Cannot reach server: ' + API_BASE_URL);
  } finally {
    clearTimeout(timer);
  }
  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(json.message || json.error || 'Request failed');
  }
  return json as T;
}

export async function fetchLevel48(): Promise<Level48Data> {
  const json = await request<{ data: Level48Data }>('/');
  return json.data;
}

export async function checkLevel48(answer: number): Promise<CheckResult> {
  return request<CheckResult>('/check', {
    method: 'POST',
    body: JSON.stringify({ answer }),
  });
}

// hint text comes from the backend and is saved in the database
export async function requestLevel48Hint(playerId: number | string): Promise<Level48HintResult> {
  const json = await request<{ data: Level48HintResult }>('/hint', {
    method: 'POST',
    body: JSON.stringify({ playerId }),
  });
  return json.data;
}