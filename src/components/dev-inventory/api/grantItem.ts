import { getDevInventoryApiEnv, readApiError } from "./env"

interface IGrantItemParams {
  playerId: string
  key: string
  quantity?: number
}

export const grantItem = async ({
  playerId,
  key,
  quantity = 1,
}: IGrantItemParams) => {
  const { baseUrl } = getDevInventoryApiEnv()
  const url = new URL("/api/items/grant", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ playerId, key, quantity }),
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось выдать предмет."))
}
