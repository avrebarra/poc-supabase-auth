// Simple token helpers — localStorage keeps things minimal for a POC.
// In production, prefer HTTP-only cookies.

const TOKEN_KEY = 'sb_access_token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
