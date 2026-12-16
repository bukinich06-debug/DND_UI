import type { ICombatLogEntry, ICombatToolCall } from "../types"

const isFace = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 20

const fromEntry = (entry: ICombatLogEntry, actors: Set<string>) => {
  const meta = entry.meta
  if (!meta) return null
  if (meta.kind === "attack") {
    if (!actors.has(meta.attacker)) return null
    return isFace(meta.d20?.natural) ? meta.d20.natural : null
  }
  if (meta.kind === "death_save") {
    if (!actors.has(meta.actor)) return null
    return isFace(meta.roll) ? meta.roll : null
  }
  return null
}

const fromToolCalls = (toolCalls: ICombatToolCall[], playerId: string) => {
  const values: number[] = []
  for (const call of toolCalls) {
    if (call.name !== "roll_dice" || call.ok === false) continue
    const result = call.result
    if (!result || typeof result !== "object") continue
    const row = result as { die?: unknown; value?: unknown; playerId?: unknown; npcId?: unknown }
    if (row.die !== "d20" || !isFace(row.value)) continue
    if (typeof row.npcId === "string" && row.npcId) continue
    if (row.playerId !== playerId) continue
    values.push(row.value)
  }
  return values
}

interface IPlayerNaturalsOptions {
  toolCalls?: ICombatToolCall[]
  actors: Set<string>
  playerId: string
}

export const playerNaturals = (
  prev: ICombatLogEntry[],
  next: ICombatLogEntry[],
  { toolCalls, actors, playerId }: IPlayerNaturalsOptions,
) => {
  const seen = new Set(prev.map((entry) => entry.id))
  const fromLog: number[] = []
  for (const entry of next) {
    if (seen.has(entry.id)) continue
    const value = fromEntry(entry, actors)
    if (value !== null) fromLog.push(value)
  }
  if (fromLog.length > 0) return fromLog
  if (!toolCalls) return []
  return fromToolCalls(toolCalls, playerId)
}
