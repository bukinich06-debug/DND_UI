import type {
  IEncounter,
  IApiEncounter,
  IApiEncounterResponse,
  IApiParticipant,
  ICombatant,
  ICombatOutcome,
} from "../types"
import { getCombatApiEnv } from "./env"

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

const mapParticipantToCombatant = (
  participant: IApiParticipant,
  currentParticipantId: string | null,
): ICombatant => ({
  id: participant.id,
  name: participant.displayName,
  type: participant.kind,
  hp: participant.hpCurrent,
  maxHp: participant.hpMax,
  feetFromPlayer: participant.feetFromPlayer,
  positionFeet: participant.positionFeet,
  initiative: participant.initiative,
  order: participant.order ?? participant.initiative,
  isOut: participant.isOut,
  isPlayerTurn: participant.id === currentParticipantId,
  actionUsed: participant.actionUsed ?? false,
  bonusActionUsed: participant.bonusActionUsed ?? false,
  reactionUsed: participant.reactionUsed ?? false,
  movementUsedFeet: participant.movementUsedFeet ?? 0,
  speed: participant.speed ?? 30,
  playerId: participant.playerId,
  deathSaveSuccess: participant.deathSaveSuccess,
  deathSaveFail: participant.deathSaveFail,
  isStable: participant.isStable,
  dead: participant.dead,
  conditions: participant.conditions,
})

const mapEncounter = (apiEncounter: IApiEncounter): IEncounter => {
  const sortedParticipants = [...apiEncounter.participants].sort(
    (a, b) => (a.order ?? a.initiative) - (b.order ?? b.initiative),
  )

  return {
    id: apiEncounter.encounterId,
    active: apiEncounter.status === "active",
    round: apiEncounter.round,
    isPlayerTurn: apiEncounter.isPlayerTurn,
    combatants: sortedParticipants.map((p) =>
      mapParticipantToCombatant(p, apiEncounter.currentParticipantId),
    ),
    log: apiEncounter.log || [],
  }
}

const mapOutcome = (
  data: ICombatOutcome | null | undefined,
): ICombatOutcome | null => {
  if (!data) return null
  return {
    victory: data.victory,
    outcome: data.outcome,
    defeated: data.defeated,
    survivors: data.survivors,
    defeatedMonsters: data.defeatedMonsters,
    capturedBy: data.capturedBy,
  }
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

  const res = await fetch(url, { signal })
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
