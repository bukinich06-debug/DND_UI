import type {
  IEncounter,
  IApiEncounter,
  IApiLogEntry,
  ICombatOutcome,
} from "../types"
import { getCombatApiEnv } from "./env"
import { mapEncounter, mapOutcome } from "../helpers/mapEncounter"
import { apiFetch } from "@/components/shared/api"

interface IAdvanceEncounterParams {
  signal?: AbortSignal
  playerId?: string
  campaignId?: string
}

interface IApiAdvanceResponse {
  success: boolean
  error?: string
  errorCode?: string
  encounter: IApiEncounter | null
  newLogEntries?: IApiLogEntry[]
  encounterEnded?: boolean
  encounterResult?: ICombatOutcome
}

interface IAdvanceEncounterResult {
  encounter: IEncounter | null
  encounterEnded: boolean
  encounterResult: ICombatOutcome | null
}

export const advanceEncounter = async ({
  signal,
  playerId: playerIdOverride,
  campaignId: campaignIdOverride,
}: IAdvanceEncounterParams = {}): Promise<IAdvanceEncounterResult> => {
  const { baseUrl, playerId, campaignId } = getCombatApiEnv({
    playerId: playerIdOverride,
    campaignId: campaignIdOverride,
  })

  const url = new URL("/api/encounter/advance", baseUrl)

  const res = await apiFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ campaignId, playerId }),
    signal,
  })

  if (!res.ok) {
    if (res.status === 400) {
      const errorData = await res.json().catch(() => ({}))
      throw new Error(errorData.error || "Не удалось продвинуть ход.")
    }
    throw new Error("Не удалось продвинуть ход.")
  }

  const data = (await res.json()) as IApiAdvanceResponse

  if (!data.success) throw new Error(data.error || "Не удалось продвинуть ход.")

  if (
    data.encounterEnded ||
    !data.encounter ||
    data.encounter.status === "ended"
  ) {
    return {
      encounter: data.encounter
        ? mapEncounter(data.encounter, {
            active: false,
            logFallback: data.newLogEntries,
          })
        : null,
      encounterEnded: true,
      encounterResult: mapOutcome(data.encounterResult),
    }
  }

  return {
    encounter: mapEncounter(data.encounter, { logFallback: data.newLogEntries }),
    encounterEnded: false,
    encounterResult: mapOutcome(data.encounterResult),
  }
}
