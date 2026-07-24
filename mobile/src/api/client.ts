import { API_URL } from '@/src/config';
import { clearTokens, getTokens, setTokens } from '@/src/lib/secureStorage';
import type { ApiResponse } from './types';

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

let refreshTask: Promise<string | null> | null = null;

async function renew(): Promise<string | null> {
  if (!refreshTask) {
    refreshTask = (async () => {
      const tokens = await getTokens();
      if (!tokens?.refreshToken) return null;
      const res = await fetch(`${API_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: tokens.refreshToken }),
      });
      if (!res.ok) {
        await clearTokens();
        return null;
      }
      const body = (await res.json()) as ApiResponse<{
        accessToken: string;
        refreshToken?: string;
      }>;
      if (!body.success) {
        await clearTokens();
        return null;
      }
      await setTokens({
        accessToken: body.data.accessToken,
        refreshToken: body.data.refreshToken ?? tokens.refreshToken,
      });
      return body.data.accessToken;
    })().finally(() => {
      refreshTask = null;
    });
  }
  return refreshTask;
}

export async function api<T>(
  path: string,
  method: Method = 'GET',
  body?: unknown,
  retried = false,
): Promise<T> {
  const tokens = await getTokens();
  const url = `${API_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(tokens?.accessToken ? { Authorization: `Bearer ${tokens.accessToken}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error(`Cannot reach server at ${API_URL}. Is backend + Mongo running?`);
  }

  if (res.status === 401 && !retried) {
    const next = await renew();
    if (next) return api<T>(path, method, body, true);
  }

  const payload = (await res.json().catch(() => ({
    success: false,
    message: 'Unable to reach FreshGo',
    data: null as T,
  }))) as ApiResponse<T>;

  if (!res.ok || !payload.success) {
    throw new Error(payload.message || 'Something went wrong');
  }

  return payload.data;
}

export function idOf(doc: { _id?: string; id?: string } | null | undefined): string {
  if (!doc) return '';
  return String(doc.id ?? doc._id ?? '');
}
