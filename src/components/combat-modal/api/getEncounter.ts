import type { IApiEncounterResponse, ICombatOutcome, IEncounter } from "../types"
import { getCombatApiEnv } from "./env"
import { mapEncounter, mapOutcome } from "../helpers/mapEncounter"
import { apiFetch } from "@/components/shared/api"

interface IGetEncounterParams {
  signal?: AbortSignal
  playerId?: string
  campaignId?: string
}

interface IGetEncounterResult {
  hasActiveEncounter: boolean
  encounter: IEncounter | null
  encounterResult: ICombatOutcome | null
}

export const getEncounter = async ({
  signal,
  playerId: playerIdOverride,
  campaignId: campaignIdOverride,
}: IGetEncounterParams = {}): Promise<IGetEncounterResult> => {
  const { baseUrl, playerId, campaignId } = getCombatApiEnv({
    playerId: playerIdOverride,
    campaignId: campaignIdOverride,
  })

  const url = new URL("/api/encounter/active", baseUrl)
  url.searchParams.set("campaignId", campaignId)
  url.searchParams.set("playerId", playerId)

  const res = await apiFetch(url, { signal })
  if (!res.ok) throw new Error("Не удалось получить данные боя.")

  const data = (await res.json()) as IApiEncounterResponse
  const encounterResult = mapOutcome(data.encounterResult)

  if (!data.encounter) {
    return {
      hasActiveEncounter: false,
      encounter: null,
      encounterResult,
    }
  }

  return {
    hasActiveEncounter: Boolean(data.hasActiveEncounter),
    encounter: mapEncounter(data.encounter),
    encounterResult,
  }
}
