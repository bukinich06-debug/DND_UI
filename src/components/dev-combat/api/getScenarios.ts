import type { IScenario } from "../types"
import { getDevCombatApiEnv, readApiError } from "./env"

interface IGetScenariosParams {
  signal?: AbortSignal
}

const isScenario = (value: unknown): value is IScenario => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    Array.isArray(item.enemies)
  )
}

export const getScenarios = async ({
  signal,
}: IGetScenariosParams = {}): Promise<IScenario[]> => {
  const { baseUrl } = getDevCombatApiEnv()
  const url = new URL("/api/test/combat/scenarios", baseUrl)
  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось загрузить сценарии боя."),
    )

  const data: unknown = await res.json()
  if (!Array.isArray(data) || !data.every(isScenario))
    throw new Error("Некорректный ответ списка сценариев.")

  return data
}
