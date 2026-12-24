import type { IShopSession } from "../types"
import { getDevShopApiEnv, readApiError } from "./env"

interface IStartShopParams {
  scenarioId: string
  signal?: AbortSignal
}

export const startShop = async ({
  scenarioId,
  signal,
}: IStartShopParams): Promise<IShopSession> => {
  const { baseUrl } = getDevShopApiEnv()
  const url = new URL("/api/test/shop", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenario: scenarioId }),
    signal,
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось открыть магазин."))

  const data: unknown = await res.json()
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Некорректный ответ запуска магазина.")

  const item = data as Record<string, unknown>
  if (
    typeof item.campaignId !== "string" ||
    typeof item.playerId !== "string" ||
    typeof item.npcId !== "string"
  )
    throw new Error("Некорректный ответ запуска магазина.")

  return {
    scenarioId:
      typeof item.scenarioId === "string" ? item.scenarioId : scenarioId,
    campaignId: item.campaignId,
    playerId: item.playerId,
    npcId: item.npcId,
  }
}
