export interface IGuestSession {
  token: string
  campaignId: string
  playerId: string
  expiresAt: string
}

const STORAGE_KEY = "dnd_guest_session_v1"
const LOG_PREFIX = "dnd_turn_log_v1:"

let current: IGuestSession | null = null
let loaded = false
const listeners = new Set<() => void>()

const isBrowser = () => typeof window !== "undefined"

const parseSession = (raw: string | null): IGuestSession | null => {
  if (!raw) return null
  try {
    const data = JSON.parse(raw) as Partial<IGuestSession>
    if (typeof data?.token !== "string" || !data.token) return null
    return {
      token: data.token,
      campaignId: typeof data.campaignId === "string" ? data.campaignId : "",
      playerId: typeof data.playerId === "string" ? data.playerId : "",
      expiresAt: typeof data.expiresAt === "string" ? data.expiresAt : "",
    }
  } catch {
    return null
  }
}

const notify = () => {
  for (const listener of listeners) listener()
}

const ensureLoaded = () => {
  if (loaded || !isBrowser()) return
  loaded = true
  try {
    current = parseSession(window.localStorage.getItem(STORAGE_KEY))
  } catch {
    current = null
  }
  window.addEventListener("storage", (event) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return
    current = parseSession(event.newValue)
    notify()
  })
}

const envCampaignId = () =>
  process.env.NEXT_PUBLIC_COMPANY_ID || process.env.NEXT_PUBLIC_CAMPAIGN_ID || ""

const envPlayerId = () => process.env.NEXT_PUBLIC_PLAYER_ID || ""

/**
 * Локальный dev-режим без гостевого входа: только development, env-ID заданы
 * и NEXT_PUBLIC_GUEST_AUTH_ENABLED не равен "true". В production fallback запрещён.
 */
export const isLocalDevFallback = () => {
  if (process.env.NODE_ENV !== "development") return false
  if (process.env.NEXT_PUBLIC_GUEST_AUTH_ENABLED === "true") return false
  return Boolean(envCampaignId() && envPlayerId())
}

/** Нужен ли экран ввода кода доступа. */
export const isGuestAuthEnabled = () => !isLocalDevFallback()

export const getGuestSession = (): IGuestSession | null => {
  ensureLoaded()
  return current
}

export const getGuestToken = (): string | null => getGuestSession()?.token ?? null

export const getGuestCampaignId = (): string => {
  const session = getGuestSession()
  if (session?.campaignId) return session.campaignId
  if (session) return ""
  if (isLocalDevFallback()) return envCampaignId()
  return ""
}

export const getGuestPlayerId = (): string => {
  const session = getGuestSession()
  if (session?.playerId) return session.playerId
  if (session) return ""
  if (isLocalDevFallback()) return envPlayerId()
  return ""
}

export const setGuestSession = (session: IGuestSession) => {
  ensureLoaded()
  loaded = true
  current = { ...session }
  if (isBrowser()) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
    } catch {
      /* хранилище недоступно: сессия живёт в памяти */
    }
  }
  notify()
}

export const clearGuestSession = () => {
  ensureLoaded()
  loaded = true
  const had = current !== null
  current = null
  if (isBrowser()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }
  if (had) notify()
}

export const subscribeGuestSession = (listener: () => void) => {
  ensureLoaded()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const droppedLogs = new Set<string>()

/** Удаляет сохранённый журнал кампании (при «Начать заново»). */
export const dropTurnLog = (campaignId: string) => {
  if (!campaignId) return
  droppedLogs.add(campaignId)
  if (!isBrowser()) return
  try {
    window.localStorage.removeItem(LOG_PREFIX + campaignId)
  } catch {
    /* ignore */
  }
}

export const readTurnLog = (campaignId: string): unknown => {
  if (!campaignId || !isBrowser() || droppedLogs.has(campaignId)) return null
  try {
    const raw = window.localStorage.getItem(LOG_PREFIX + campaignId)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const writeTurnLog = (campaignId: string, value: unknown) => {
  if (!campaignId || !isBrowser() || droppedLogs.has(campaignId)) return
  try {
    window.localStorage.setItem(LOG_PREFIX + campaignId, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}
