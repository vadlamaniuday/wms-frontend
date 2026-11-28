const TOKEN_STORAGE_KEY = 'wms.auth.token'

export class ApiError extends Error {
  readonly status: number
  readonly data: unknown

  constructor(status: number, message: string, data: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function storeToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Storage can be unavailable in private browsing; the in-memory session
    // still works for the current page.
  }
}

export function getApiBaseUrl(): string {
  return __API_BASE_URL__.replace(/\/+$/, '')
}

function apiUrl(path: string): string {
  return `${getApiBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`
}

function parseBody(text: string): unknown {
  if (!text) {
    return null
  }
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

function messageFromBody(body: unknown, status: number): string {
  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>
    if (typeof record.detail === 'string') {
      return record.detail
    }
    if (typeof record.message === 'string') {
      return record.message
    }
    for (const value of Object.values(record)) {
      if (typeof value === 'string') {
        return value
      }
      if (Array.isArray(value) && typeof value[0] === 'string') {
        return value[0]
      }
    }
  }
  return `Request failed with status ${status}.`
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  body?: unknown
  token?: string | null
  signal?: AbortSignal
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const token =
    options.token === undefined ? getStoredToken() : options.token
  if (token) {
    headers.Authorization = `Token ${token}`
  }

  const response = await fetch(apiUrl(path), {
    method: options.method ?? 'GET',
    headers,
    body:
      options.body === undefined ? undefined : JSON.stringify(options.body),
    signal: options.signal,
  })

  if (response.status === 204) {
    return undefined as T
  }

  const body = parseBody(await response.text())

  if (!response.ok) {
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event('wms:unauthorized'))
    }
    throw new ApiError(
      response.status,
      messageFromBody(body, response.status),
      body,
    )
  }

  return body as T
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Something went wrong. Please try again.'
}

export function fieldError(error: unknown, field: string): string | undefined {
  if (!(error instanceof ApiError) || !error.data || typeof error.data !== 'object') {
    return undefined
  }
  const value = (error.data as Record<string, unknown>)[field]
  if (typeof value === 'string') {
    return value
  }
  if (Array.isArray(value) && typeof value[0] === 'string') {
    return value[0]
  }
  return undefined
}
