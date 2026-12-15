import type {
  IEncounter,
  IApiEncounter,
  IApiLogEntry,
  ICombatOutcome,
} from "../types"
import { getCombatApiEnv } from "./env"
import { mapEncounter, mapOutcome } from "../helpers/mapEncounter"

interface IPlayerCombatTurnParams {
  encounterId: string
  playerAction: string
  signal?: AbortSignal
  playerId?: string
  campaignId?: string
}

export interface IPlayerCombatTurnResult {
  encounter: IEncounter | null
  say?: string
  error?: string
  actionRejected?: boolean
  rejectionReason?: string | null
  encounterEnded?: boolean
  encounterResult?: ICombatOutcome
}

interface IApiPlayerTurnResponse {
  success?: boolean
  say?: string
  error?: string
  actionRejected?: boolean
  rejectionReason?: string | null
  do?: string
  toolCalls?: unknown[]
  encounter?: IApiEncounter
  newLogEntries?: IApiLogEntry[]
  encounterEnded?: boolean
  encounterResult?: ICombatOutcome
}

export const playerCombatTurn = async ({
  encounterId,
  playerAction,
  signal,
  playerId: playerIdOverride,
  campaignId: campaignIdOverride,
}: IPlayerCombatTurnParams): Promise<IPlayerCombatTurnResult> => {
  const { baseUrl, playerId, campaignId } = getCombatApiEnv({
    playerId: playerIdOverride,
    campaignId: campaignIdOverride,
  })

  const url = new URL("/api/encounter/player-turn", baseUrl)

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        campaignId,
        encounterId,
        playerId,
        playerAction,
      }),
      signal,
    })

    const data = (await res.json()) as IApiPlayerTurnResponse

    if (!res.ok) {
      return {
        encounter: null,
        actionRejected: true,
        rejectionReason: data.error || "Не удалось выполнить ход игрока.",
      }
    }

    if (data.actionRejected === true) {
      return {
        encounter: null,
        actionRejected: true,
        rejectionReason: data.rejectionReason || "Действие отклонено.",
      }
    }

    if (
      data.encounterEnded ||
      !data.encounter ||
      data.encounter?.status === "ended"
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
          say: data.say,
          encounterEnded: true,
          encounterResult: mapOutcome(data.encounterResult) ?? undefined,
        }
      }
      throw new Error("Не получен обновлённый бой в ответе.")
    }

    return {
      encounter: mapEncounter(data.encounter, {
        logFallback: data.newLogEntries,
      }),
      say: data.say,
      encounterEnded: data.encounterEnded,
      encounterResult: mapOutcome(data.encounterResult) ?? undefined,
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err
    if (err instanceof Error) throw err
    throw new Error("Не удалось выполнить ход игрока.")
  }
}
