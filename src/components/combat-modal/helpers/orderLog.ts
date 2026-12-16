import type { IApiLogEntry, ICombatLogEntry } from "../types"

const OUTCOMES = new Set(["victory", "captured", "defeat", "fled", "abandoned"])

export const isOutcomeMeta = (meta: unknown) => {
  if (!meta || typeof meta !== "object") return false
  const outcome = (meta as { outcome?: unknown }).outcome
  return typeof outcome === "string" && OUTCOMES.has(outcome)
}

export const orderLog = (raw: IApiLogEntry[], mapped: ICombatLogEntry[]) => {
  const rest: ICombatLogEntry[] = []
  const outcomes: ICombatLogEntry[] = []
  for (let i = 0; i < mapped.length; i += 1) {
    if (isOutcomeMeta(raw[i]?.meta)) outcomes.push(mapped[i])
    else rest.push(mapped[i])
  }
  return [...rest, ...outcomes]
}
