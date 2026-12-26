/**
 * Thin fetch wrapper for the Bechedaw Express API.
 * Works in Server Components, Route Handlers and the browser.
 *
 * Every API response has the shape
 *   success: { success: true,  message, data, meta? }
 *   failure: { success: false, message, errors? }
 * Failures are thrown as ApiError so callers (and TanStack Query) can catch
 * them in one place and show a toast.
 *
 * Auth: with `auth: true`, browser calls get a BetterAuth JWT through the
 * token getter registered in components/providers.tsx. Server calls pass the
 * token string from lib/session.ts `getApiToken()` as `auth`.
 */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"
).replace(/\/$/, "")

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type FieldError = { path: string; message: string }

export type ApiResult<T> = {
  message: string
  data: T
  meta?: PaginationMeta
}

type ApiEnvelope<T> =
  | { success: true; message: string; data: T; meta?: PaginationMeta }
  | { success: false; message: string; errors?: FieldError[] }

export class ApiError extends Error {
  /** HTTP status, or 0 when the server could not be reached. */
  readonly status: number
  readonly errors: FieldError[]

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.errors = errors
  }
}

type QueryValue = string | number | boolean | null | undefined
export type QueryParams = Record<string, QueryValue | QueryValue[]>

type TokenGetter = () => Promise<string | null>
let tokenGetter: TokenGetter | null = null

/** Registered once in the browser to supply the BetterAuth JWT. */
export function setTokenGetter(getter: TokenGetter | null) {
  tokenGetter = getter
}

export type ApiRequestOptions = Omit<RequestInit, "body" | "method"> & {
  query?: QueryParams
  body?: unknown
  /** Attach a Bearer token. A string is used as-is; `true` asks the token getter. */
  auth?: boolean | string
}

/** Builds `?a=1&b=2`, skipping empty values so filters stay clean in URLs. */
export function buildQueryString(query?: QueryParams): string {
  if (!query) return ""
  const params = new URLSearchParams()
  for (const [key, raw] of Object.entries(query)) {
    const values = Array.isArray(raw) ? raw : [raw]
    for (const value of values) {
      if (value === undefined || value === null || value === "") continue
      params.append(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `?${qs}` : ""
}

async function request<T>(
  method: string,
  path: string,
  { query, body, auth, headers, ...init }: ApiRequestOptions = {}
): Promise<ApiResult<T>> {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}${buildQueryString(query)}`
  const finalHeaders = new Headers(headers)
  finalHeaders.set("Accept", "application/json")

  let payload: BodyInit | undefined
  if (body !== undefined) {
    if (body instanceof FormData) {
      payload = body
    } else {
      finalHeaders.set("Content-Type", "application/json")
      payload = JSON.stringify(body)
    }
  }

  if (auth) {
    const token =
      typeof auth === "string" ? auth : tokenGetter ? await tokenGetter() : null
    if (!token) throw new ApiError(401, "Please log in to continue")
    finalHeaders.set("Authorization", `Bearer ${token}`)
  }

  let response: Response
  try {
    response = await fetch(url, {
      cache: "no-store",
      ...init,
      method,
      headers: finalHeaders,
      body: payload,
    })
  } catch {
    throw new ApiError(
      0,
      "Can't reach the server. Check your connection and try again."
    )
  }

  let json: ApiEnvelope<T> | null = null
  try {
    json = (await response.json()) as ApiEnvelope<T>
  } catch {
    // Non-JSON body (e.g. a platform error page).
  }

  if (!response.ok || !json || json.success === false) {
    const message =
      json?.message ??
      (response.status >= 500
        ? "The server ran into a problem. Please try again shortly."
        : `Request failed (${response.status})`)
    const errors = json && json.success === false ? (json.errors ?? []) : []
    throw new ApiError(response.status, message, errors)
  }

  return { message: json.message, data: json.data, meta: json.meta }
}

export const api = {
  get: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>("POST", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>("PATCH", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) =>
    request<T>("PUT", path, { ...options, body }),
  delete: <T>(path: string, options?: ApiRequestOptions) =>
    request<T>("DELETE", path, options),
}

/** Human-readable message for any thrown value: use in toast.error(). */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error) return error.message
  return "Something went wrong"
}
