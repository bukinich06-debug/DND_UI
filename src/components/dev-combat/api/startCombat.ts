import type { ICombatSession } from "../types"
import { getDevCombatApiEnv, readApiError } from "./env"

interface IStartCombatParams {
  scenarioId: string
  signal?: AbortSignal
}

const isSession = (value: unknown): value is ICombatSession => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.campaignId === "string" &&
    typeof item.playerId === "string" &&
    typeof item.encounterId === "string"
  )
}

export const startCombat = async ({
  scenarioId,
  signal,
}: IStartCombatParams): Promise<ICombatSession> => {
  const { baseUrl } = getDevCombatApiEnv()
  const url = new URL("/api/test/combat", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenarioId }),
    signal,
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось начать бой."))

  const data: unknown = await res.json()
  if (!isSession(data)) throw new Error("Некорректный ответ запуска боя.")
  return data
}
