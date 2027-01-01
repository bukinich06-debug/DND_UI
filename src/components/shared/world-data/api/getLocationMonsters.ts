import { getGuestPlayerId } from "@/components/shared/guest-session"
import type { IMonstersAtLocation } from "../types"
import { apiFetch } from "@/components/shared/api"

export const getLocationMonsters = async ({
  signal,
}: { signal?: AbortSignal } = {}): Promise<IMonstersAtLocation> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const playerId = getGuestPlayerId()
  if (!baseUrl || !playerId) return { locationId: null, monsters: [] }

  try {
    const url = new URL("/api/location/player/monsters", baseUrl)
    url.searchParams.set("playerId", playerId)

    const res = await apiFetch(url, { signal })
    if (!res.ok) return { locationId: null, monsters: [] }

    const data = (await res.json()) as Partial<IMonstersAtLocation>
    return {
      locationId: data.locationId ?? null,
      monsters: Array.isArray(data.monsters) ? data.monsters : [],
    }
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === "AbortError") throw err
    return { locationId: null, monsters: [] }
  }
}
