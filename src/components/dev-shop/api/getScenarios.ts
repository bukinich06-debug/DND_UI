import type { IShopScenario } from "../types"
import { getDevShopApiEnv, readApiError } from "./env"

interface IGetScenariosParams {
  signal?: AbortSignal
}

const parseScenario = (value: unknown): IShopScenario | null => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const item = value as Record<string, unknown>
  if (typeof item.id !== "string" || typeof item.name !== "string") return null

  const coinsCp =
    typeof item.playerCoinsCp === "number"
      ? item.playerCoinsCp
      : typeof item.coinsCp === "number"
        ? item.coinsCp
        : null
  if (coinsCp === null) return null

  if (
    item.description !== null &&
    item.description !== undefined &&
    typeof item.description !== "string"
  )
    return null

  if (
    item.specialtyName !== null &&
    item.specialtyName !== undefined &&
    typeof item.specialtyName !== "string"
  )
    return null

  if (
    item.specialtyKey !== null &&
    item.specialtyKey !== undefined &&
    typeof item.specialtyKey !== "string"
  )
    return null

  if (
    item.emptyStock !== null &&
    item.emptyStock !== undefined &&
    typeof item.emptyStock !== "boolean"
  )
    return null

  if (
    item.itemsCount !== null &&
    item.itemsCount !== undefined &&
    typeof item.itemsCount !== "number"
  )
    return null

  return {
    id: item.id,
    name: item.name,
    description: typeof item.description === "string" ? item.description : "",
    coinsCp,
    specialtyName:
      typeof item.specialtyName === "string" ? item.specialtyName : undefined,
    specialtyKey:
      typeof item.specialtyKey === "string" ? item.specialtyKey : undefined,
    emptyStock: typeof item.emptyStock === "boolean" ? item.emptyStock : undefined,
    itemsCount: typeof item.itemsCount === "number" ? item.itemsCount : undefined,
  }
}

export const getScenarios = async ({
  signal,
}: IGetScenariosParams = {}): Promise<IShopScenario[]> => {
  const { baseUrl } = getDevShopApiEnv()
  const url = new URL("/api/test/shop/scenarios", baseUrl)
  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось загрузить сценарии магазина."),
    )

  const data: unknown = await res.json()
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Некорректный ответ списка сценариев.")

  const scenarios = (data as { scenarios?: unknown }).scenarios
  if (!Array.isArray(scenarios))
    throw new Error("Некорректный ответ списка сценариев.")

  const parsed = scenarios.map(parseScenario)
  if (parsed.some((scenario) => !scenario))
    throw new Error("Некорректный ответ списка сценариев.")

  return parsed as IShopScenario[]
}
