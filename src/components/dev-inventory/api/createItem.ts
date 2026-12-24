import type { ICreateCustomItemInput } from "../types"
import { getDevInventoryApiEnv, readApiError } from "./env"

export const createItem = async (input: ICreateCustomItemInput) => {
  const { baseUrl } = getDevInventoryApiEnv()
  const url = new URL("/api/items", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      campaignId: input.campaignId,
      playerId: input.playerId,
      name: input.name,
      kind: input.kind,
      description: input.description,
      weight: input.weight ?? null,
      quantity: input.quantity ?? 1,
      rarity: null,
      valueCp: null,
      properties: null,
    }),
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось создать предмет."))
}
