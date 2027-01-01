import {
  clearGuestSession,
  getGuestToken,
} from "@/components/shared/guest-session"

export type ApiAuthEvent =
  | { type: "unauthorized" }
  | { type: "mismatch" }
  | { type: "rateLimited"; message: string | null }

const listeners = new Set<(event: ApiAuthEvent) => void>()

export const subscribeApiAuth = (listener: (event: ApiAuthEvent) => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const emit = (event: ApiAuthEvent) => {
  for (const listener of listeners) listener(event)
}

const toUrl = (input: RequestInfo | URL): URL | null => {
  try {
    let raw: string
    if (typeof input === "string") raw = input
    else if (input instanceof URL) raw = input.href
    else raw = input.url
    const base =
      typeof window !== "undefined"
        ? window.location.href
        : process.env.NEXT_PUBLIC_API_URL
    return new URL(raw, base)
  } catch {
    return null
  }
}

const isApiRequest = (url: URL | null) => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL
  if (!url || !apiUrl) return false
  try {
    const api = new URL(apiUrl)
    if (url.origin !== api.origin) return false
    const prefix = api.pathname.replace(/\/+$/, "")
    return url.pathname === prefix || url.pathname.startsWith(prefix + "/")
  } catch {
    return false
  }
}

const readJson = async (res: Response): Promise<Record<string, unknown> | null> => {
  try {
    const data: unknown = await res.clone().json()
    if (data && typeof data === "object" && !Array.isArray(data))
      return data as Record<string, unknown>
  } catch {
    /* ignore */
  }
  return null
}

/**
 * Обёртка над fetch: добавляет Authorization: Bearer для запросов к NEXT_PUBLIC_API_URL
 * и сообщает шлюзу о 401, 403 SESSION_MISMATCH и 429.
 */
export const apiFetch = async (
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> => {
  const url = toUrl(input)
  const apiRequest = isApiRequest(url)
  const headers = new Headers(
    init?.headers ?? (input instanceof Request ? input.headers : undefined),
  )

  const token = getGuestToken()
  if (apiRequest && token && !headers.has("Authorization"))
    headers.set("Authorization", `Bearer ${token}`)

  const res = await fetch(input, { ...init, headers })
  if (!apiRequest) return res

  const isStart = url?.pathname.endsWith("/api/guest/start") ?? false

  if (res.status === 401 && !isStart) {
    clearGuestSession()
    emit({ type: "unauthorized" })
  } else if (res.status === 403) {
    const data = await readJson(res)
    if (data?.code === "SESSION_MISMATCH") emit({ type: "mismatch" })
  } else if (res.status === 429) {
    const data = await readJson(res)
    const message = typeof data?.error === "string" ? data.error : null
    emit({ type: "rateLimited", message })
  }

  return res
}
