import { apiFetch } from "@/components/shared/api"

export interface IGuestStartResult {
  token: string
  campaignId: string
  playerId: string
  expiresAt: string
}

export interface IGuestSessionInfo {
  campaignId: string
  playerId: string
  expiresAt: string
}

export type GuestStartError = "invalidCode" | "tooMany" | "unavailable" | "network"

export class GuestApiError extends Error {
  status: number
  kind: GuestStartError

  constructor(status: number, kind: GuestStartError, message: string) {
    super(message)
    this.status = status
    this.kind = kind
  }
}

const baseUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL
  if (!url) throw new GuestApiError(0, "unavailable", "")
  return url
}

const readError = async (res: Response) => {
  try {
    const data = (await res.json()) as { error?: unknown }
    if (typeof data?.error === "string") return data.error
  } catch {
    /* ignore */
  }
  return ""
}

const kindOf = (status: number): GuestStartError => {
  if (status === 401) return "invalidCode"
  if (status === 429) return "tooMany"
  return "unavailable"
}

const asString = (value: unknown) => (typeof value === "string" ? value : "")

export const startGuestSession = async (
  accessCode: string,
): Promise<IGuestStartResult> => {
  let res: Response
  try {
    res = await apiFetch(new URL("/api/guest/start", baseUrl()), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accessCode }),
    })
  } catch (err) {
    if (err instanceof GuestApiError) throw err
    throw new GuestApiError(0, "network", "")
  }
  if (!res.ok)
    throw new GuestApiError(res.status, kindOf(res.status), await readError(res))
  const data = (await res.json()) as Record<string, unknown>
  const token = asString(data.token)
  const campaignId = asString(data.campaignId)
  const playerId = asString(data.playerId)
  if (!token || !campaignId || !playerId)
    throw new GuestApiError(res.status, "unavailable", "")
  return { token, campaignId, playerId, expiresAt: asString(data.expiresAt) }
}

export type GuestSessionResult =
  | { ok: true; session: IGuestSessionInfo }
  | { ok: false; status: number }

/** Проверяет токен (из хранилища или из ссылки) и возвращает актуальные ID. */
export const fetchGuestSession = async (
  token: string,
): Promise<GuestSessionResult> => {
  try {
    const res = await apiFetch(new URL("/api/guest/session", baseUrl()), {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!res.ok) return { ok: false, status: res.status }
    const data = (await res.json()) as Record<string, unknown>
    const campaignId = asString(data.campaignId)
    const playerId = asString(data.playerId)
    if (!campaignId || !playerId) return { ok: false, status: 0 }
    return {
      ok: true,
      session: { campaignId, playerId, expiresAt: asString(data.expiresAt) },
    }
  } catch {
    return { ok: false, status: 0 }
  }
}

export type GuestRestartResult =
  | { ok: true; session: IGuestSessionInfo }
  | { ok: false; status: number; campaignId: string; playerId: string; message: string }

export const restartGuestSession = async (
  expectedCampaignId: string,
): Promise<GuestRestartResult> => {
  try {
    const res = await apiFetch(new URL("/api/guest/restart", baseUrl()), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expectedCampaignId }),
    })
    if (!res.ok) {
      let campaignId = ""
      let playerId = ""
      let message = ""
      try {
        const data = (await res.json()) as Record<string, unknown>
        campaignId = asString(data.campaignId)
        playerId = asString(data.playerId)
        message = asString(data.error)
      } catch {
        /* ignore */
      }
      return { ok: false, status: res.status, campaignId, playerId, message }
    }
    const data = (await res.json()) as Record<string, unknown>
    return {
      ok: true,
      session: {
        campaignId: asString(data.campaignId),
        playerId: asString(data.playerId),
        expiresAt: asString(data.expiresAt),
      },
    }
  } catch {
    return { ok: false, status: 0, campaignId: "", playerId: "", message: "" }
  }
}
