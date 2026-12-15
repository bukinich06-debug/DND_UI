import type {
  IEncounter,
  IApiEncounterResponse,
  IApiParticipant,
  ICombatant,
} from "../types"
import { getCombatApiEnv } from "./env"

interface IGetEncounterParams {
  signal?: AbortSignal
  playerId?: string
  campaignId?: string
}

const mapParticipantToCombatant = (
  participant: IApiParticipant,
  currentParticipantId: string,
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

export const getEncounter = async ({
  signal,
  playerId: playerIdOverride,
  campaignId: campaignIdOverride,
}: IGetEncounterParams = {}): Promise<IEncounter | null> => {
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

  if (!data.hasActiveEncounter || !data.encounter) return null

  const sortedParticipants = [...data.encounter.participants].sort(
    (a, b) => (a.order ?? a.initiative) - (b.order ?? b.initiative),
  )

  return {
    id: data.encounter.encounterId,
    active: data.encounter.status === "active",
    round: data.encounter.round,
    isPlayerTurn: data.encounter.isPlayerTurn,
    combatants: sortedParticipants.map((p) =>
      mapParticipantToCombatant(p, data.encounter!.currentParticipantId),
    ),
    log: data.encounter.log || [],
  }
}
