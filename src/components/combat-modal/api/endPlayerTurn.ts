import type {
  IEncounter,
  IApiEncounter,
  IApiLogEntry,
  ICombatOutcome,
} from "../types"
import { getCombatApiEnv } from "./env"
import { mapEncounter, mapOutcome } from "../helpers/mapEncounter"
import { apiFetch } from "@/components/shared/api"

interface IEndPlayerTurnParams {
  signal?: AbortSignal
  playerId?: string
  campaignId?: string
}

interface IApiEndTurnResponse {
  success: boolean
  error?: string
  errorCode?: string
  encounter?: IApiEncounter
  newLogEntries?: IApiLogEntry[]
  encounterEnded?: boolean
  encounterResult?: ICombatOutcome
}

export interface IEndPlayerTurnResult {
  encounter: IEncounter | null
  encounterEnded?: boolean
  encounterResult?: ICombatOutcome
}

export const endPlayerTurn = async ({
  signal,
  playerId: playerIdOverride,
  campaignId: campaignIdOverride,
}: IEndPlayerTurnParams = {}): Promise<IEndPlayerTurnResult> => {
  const { baseUrl, playerId, campaignId } = getCombatApiEnv({
    playerId: playerIdOverride,
    campaignId: campaignIdOverride,
  })

  const url = new URL("/api/encounter/end-turn", baseUrl)

  const res = await apiFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ campaignId, playerId }),
    signal,
  })

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}))
    throw new Error(errorData.error || "Не удалось завершить ход.")
  }

  const data = (await res.json()) as IApiEndTurnResponse

  if (!data.success) throw new Error(data.error || "Не удалось завершить ход.")

  if (
    data.encounterEnded ||
    !data.encounter ||
    data.encounter.status === "ended"
  ) {
    if (
      data.encounterResult &&
      (data.encounterEnded || data.encounter?.status === "ended")
    ) {
      return {
        encounter: data.encounter
          ? mapEncounter(data.encounter, {
              active: false,
              logFallback: data.newLogEntries,
            })
          : null,
        encounterEnded: true,
        encounterResult: mapOutcome(data.encounterResult) ?? undefined,
      }
    }
    throw new Error(data.error || "Не удалось завершить ход.")
  }

  return {
    encounter: mapEncounter(data.encounter, { logFallback: data.newLogEntries }),
    encounterEnded: data.encounterEnded,
    encounterResult: mapOutcome(data.encounterResult) ?? undefined,
  }
}
