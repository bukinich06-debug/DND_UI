import type {
  ICatalogEntry,
  IInventoryScenario,
  IScenariosResponse,
} from "../types"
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

const parseCatalog = (value: unknown): ICatalogEntry[] => {
  if (!Array.isArray(value)) return []
  const entries: ICatalogEntry[] = []
  for (const row of value) {
    if (typeof row === "string" && row.trim()) {
      entries.push({ key: row.trim() })
      continue
    }
    if (!row || typeof row !== "object" || Array.isArray(row)) continue
    const item = row as Record<string, unknown>
    if (typeof item.key !== "string" || !item.key.trim()) continue
    entries.push({
      key: item.key.trim(),
      name: typeof item.name === "string" ? item.name : undefined,
    })
  }
  return entries
}

export const getScenarios = async ({
  signal,
}: IGetScenariosParams = {}): Promise<IScenariosResponse> => {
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

  const body = data as { scenarios?: unknown; catalog?: unknown }
  const scenarios = body.scenarios
  if (!Array.isArray(scenarios) || !scenarios.every(isScenario))
    throw new Error("Некорректный ответ списка сценариев.")

  return {
    scenarios,
    catalog: parseCatalog(body.catalog),
  }
}
