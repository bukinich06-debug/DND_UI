import type { IInventorySession } from "../types"
import { getDevInventoryApiEnv, readApiError } from "./env"

interface IStartInventoryParams {
  scenarioId: string
  signal?: AbortSignal
}

const isSession = (value: unknown): value is IInventorySession => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.scenarioId === "string" &&
    typeof item.campaignId === "string" &&
    typeof item.playerId === "string"
  )
}

export const startInventory = async ({
  scenarioId,
  signal,
}: IStartInventoryParams): Promise<IInventorySession> => {
  const { baseUrl } = getDevInventoryApiEnv()
  const url = new URL("/api/test/inventory", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenarioId }),
    signal,
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось открыть инвентарь."))

  const data: unknown = await res.json()
  if (!isSession(data))
    throw new Error("Некорректный ответ запуска инвентаря.")
  return data
}
