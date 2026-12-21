import { createAuthClient } from 'better-auth/react';
import { jwtClient } from 'better-auth/client/plugins';

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5001'
).replace(/\/$/, '');

export const authClient = createAuthClient({
  baseURL: API_BASE_URL,
  basePath: '/api/auth',
  fetchOptions: {
    credentials: 'include',
  },
  plugins: [jwtClient()],
});

const TOKEN_STORAGE_KEY = 'nexwaste_jwt_token';

export function getStoredJwt(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredJwt(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

/**
 * Exchanges the active Better Auth session cookie for a fresh signed JWT
 * from GET /api/auth/token and caches it for Express Bearer requests.
 */
export async function refreshJwtFromSession(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/token`, {
      method: 'GET',
      credentials: 'include',
    });

    if (!res.ok) {
      setStoredJwt(null);
      return null;
    }

    const body = (await res.json()) as { token?: string };
    if (typeof body.token === 'string' && body.token.length > 0) {
      setStoredJwt(body.token);
      return body.token;
    }

    setStoredJwt(null);
    return null;
  } catch {
    return null;
  }
}
