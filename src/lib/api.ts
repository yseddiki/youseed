/** Error returned by the API; `code` maps to `t.errors`. */
export class ApiError extends Error {
  readonly code: string

  constructor(code: string) {
    super(code)
    this.code = code
  }
}

export const API = '/api/site/api'

type Query = Record<string, string | undefined>

async function request<T>(path: string, init: RequestInit, token?: string): Promise<T> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) }
  if (token) headers.Authorization = `Bearer ${token}`
  const response = await fetch(`${API}${path}`, { ...init, headers })
  const data = (await response.json().catch(() => null)) as ({ ok?: boolean; code?: string } & T) | null
  if (!response.ok || !data || data.ok !== true) throw new ApiError(data?.code ?? 'server_error')
  return data
}

export function apiGet<T>(path: string, query?: Query, token?: string): Promise<T> {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) if (value) params.set(key, value)
  const qs = params.toString()
  return request<T>(qs ? `${path}?${qs}` : path, { method: 'GET' }, token)
}

export function apiPost<T>(path: string, body: object, token?: string): Promise<T> {
  return request<T>(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, token)
}

/** Translate an API error code with the dictionary's `errors`, falling back to a generic message. */
export function errorText(err: unknown, errors: Record<string, string>, fallback: string): string {
  if (err instanceof ApiError && errors[err.code]) return errors[err.code]
  return fallback
}

/** Light per-browser storage; can throw in private modes, so always wrapped. */
export const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string | null) {
    try {
      if (value === null) localStorage.removeItem(key)
      else localStorage.setItem(key, value)
    } catch {
      // best effort
    }
  },
}
