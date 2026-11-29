// HTTP client for the mock. Everything goes through /api (Vite proxies it to json-server).

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const BASE = '/api';

/**
 * Dev-only failure switch to show error states on demand:
 * `?falla` fails every request; `?falla=menu` fails only paths that start with /menu.
 */
export function simulatedFailure(search: string, path: string): boolean {
  const params = new URLSearchParams(search);
  if (!params.has('falla')) return false;
  const target = params.get('falla');
  return !target || path.startsWith(`/${target}`);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (import.meta.env.DEV && simulatedFailure(window.location.search, path)) {
    // Same latency as the mock, so the loading state is visible before the error.
    await new Promise((resolve) => setTimeout(resolve, 600));
    throw new ApiError(503, `Falla simulada con ?falla en ${path}`);
  }

  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  if (!response.ok)
    throw new ApiError(response.status, `${init?.method ?? 'GET'} ${path} → ${response.status}`);
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
};
