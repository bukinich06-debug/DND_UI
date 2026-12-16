import type {
  IApiEncounter,
  IApiLogEntry,
  IApiParticipant,
  ICombatLogEntry,
  ICombatOutcome,
  ICombatant,
  IEncounter,
  TCombatLogMeta,
} from "../types"
import { sortByTurn } from "../participant-list/helpers/sortByTurn"
import { orderLog } from "./orderLog"

const isLogMeta = (meta: unknown): meta is TCombatLogMeta => {
  if (!meta || typeof meta !== "object") return false
  if (!("kind" in meta)) return false
  return typeof (meta as { kind: unknown }).kind === "string"
}

const mapParticipant = (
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
  order: participant.order,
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

const createdAtMs = (createdAt: string | Date | undefined) => {
  if (!createdAt) return 0
  if (createdAt instanceof Date) return createdAt.getTime()
  const parsed = Date.parse(createdAt)
  return Number.isNaN(parsed) ? 0 : parsed
}

const mapLogEntry = (entry: IApiLogEntry, index: number): ICombatLogEntry => {
  const timestamp = entry.timestamp ?? createdAtMs(entry.createdAt)
  return {
    id: entry.id ?? `log-${index}-${timestamp}`,
    timestamp,
    message: entry.message,
    actorName: entry.actorName ?? undefined,
    meta: isLogMeta(entry.meta) ? entry.meta : undefined,
  }
}

export const mapOutcome = (data: ICombatOutcome | null | undefined): ICombatOutcome | null => {
  if (!data) return null
  return {
    victory: data.victory,
    outcome: data.outcome,
    defeated: data.defeated ?? [],
    survivors: data.survivors ?? [],
    defeatedMonsters: data.defeatedMonsters ?? [],
    capturedBy: data.capturedBy,
    leftEnemies: data.leftEnemies ?? [],
    heroSurvived: data.heroSurvived,
    heroFate: data.heroFate,
  }
}

interface IMapEncounterOptions {
  logFallback?: IApiLogEntry[]
  active?: boolean
}

export const mapEncounter = (
  apiEncounter: IApiEncounter,
  options: IMapEncounterOptions = {},
): IEncounter => {
  const rawLog =
    apiEncounter.log && apiEncounter.log.length > 0
      ? apiEncounter.log
      : (options.logFallback ?? [])

  return {
    id: apiEncounter.encounterId,
    active: options.active ?? apiEncounter.status === "active",
    round: apiEncounter.round,
    isPlayerTurn: apiEncounter.isPlayerTurn,
    combatants: sortByTurn(
      apiEncounter.participants.map((p) =>
        mapParticipant(p, apiEncounter.currentParticipantId),
      ),
    ),
    log: orderLog(rawLog, rawLog.map(mapLogEntry)),
  }
}
