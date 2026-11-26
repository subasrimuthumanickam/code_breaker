import { BASE_URL } from './Btlevel41api';

const ROOT = `${BASE_URL}/api/braintwist/level42`;

export type SliceConfig = {
  id: number;
  x: number;
  y: number;
  rot: number;
  hasHidden: boolean;
};

export type Level42Config = {
  level: number;
  question: string;
  slices: SliceConfig[];
  completed: boolean;
  attempts: number;
};

export type Level42SubmitResult = {
  correct: boolean;
  attempts: number;
  message: string;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${ROOT}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.success) {
    throw new Error(json.message || `Level 42 request failed (${res.status})`);
  }
  return json.data;
}

export const getLevel42Config = (playerId: string | number) =>
  request<Level42Config>(`/config?playerId=${encodeURIComponent(String(playerId))}`);

export const submitLevel42Answer = (
  playerId: string | number,
  answer: number,
  draggedCount: number
) =>
  request<Level42SubmitResult>('/submit', {
    method: 'POST',
    body: JSON.stringify({ playerId, answer, draggedCount }),
  });

export type Level42HintResponse = {
  success: boolean;
  hint?: string;
  hintsUsed?: number;
  error?: string;
  message?: string;
};

export async function requestLevel42Hint(
  playerId: string | number
): Promise<Level42HintResponse> {
  try {
    const res = await fetch(`${ROOT}/hint`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ playerId }),
    });
    const json = (await res.json()) as Level42HintResponse;
    if (!res.ok && json.success) {
      return { ...json, success: false, message: `Hint request failed (${res.status})` };
    }
    return json;
  } catch (e) {
    return {
      success: false,
      error: 'SERVER_ERROR',
      message: e instanceof Error ? e.message : 'Network error',
    };
  }
}
