import type { ICombatLogEntry, ICombatToolCall } from "../types"

const isFace = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 20

const fromEntry = (entry: ICombatLogEntry) => {
  const meta = entry.meta
  if (!meta) return null
  if (meta.kind === "attack") return isFace(meta.d20?.natural) ? meta.d20.natural : null
  if (meta.kind === "death_save") return isFace(meta.roll) ? meta.roll : null
  return null
}

const fromToolCalls = (toolCalls: ICombatToolCall[]) => {
  const values: number[] = []
  for (const call of toolCalls) {
    if (call.name !== "roll_dice" || call.ok === false) continue
    const result = call.result
    if (!result || typeof result !== "object") continue
    const row = result as { die?: unknown; value?: unknown }
    if (row.die !== "d20" || !isFace(row.value)) continue
    values.push(row.value)
  }
  return values
}

export const playerNaturals = (
  prev: ICombatLogEntry[],
  next: ICombatLogEntry[],
  toolCalls?: ICombatToolCall[],
) => {
  const seen = new Set(prev.map((entry) => entry.id))
  const fromLog: number[] = []
  for (const entry of next) {
    if (seen.has(entry.id)) continue
    const value = fromEntry(entry)
    if (value !== null) fromLog.push(value)
  }
  if (fromLog.length > 0) return fromLog
  if (!toolCalls) return []
  return fromToolCalls(toolCalls)
}
