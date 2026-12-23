import type { IInventoryScenario } from "../types"
import { getDevInventoryApiEnv, readApiError } from "./env"

interface IGetScenariosParams {
  signal?: AbortSignal
}

const isScenario = (value: unknown): value is IInventoryScenario => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.description === "string" &&
    typeof item.coinsCp === "number" &&
    typeof item.itemsCount === "number"
  )
}

export const getScenarios = async ({
  signal,
}: IGetScenariosParams = {}): Promise<IInventoryScenario[]> => {
  const { baseUrl } = getDevInventoryApiEnv()
  const url = new URL("/api/test/inventory/scenarios", baseUrl)
  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось загрузить сценарии инвентаря."),
    )

  const data: unknown = await res.json()
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Некорректный ответ списка сценариев.")

  const scenarios = (data as { scenarios?: unknown }).scenarios
  if (!Array.isArray(scenarios) || !scenarios.every(isScenario))
    throw new Error("Некорректный ответ списка сценариев.")

  return scenarios
}
