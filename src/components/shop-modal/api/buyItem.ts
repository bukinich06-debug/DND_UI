import { getShopApiEnv, readApiError } from "./env"

interface IBuyItemParams {
  npcId: string
  itemId: string
  quantity: number
  playerId?: string
}

export const buyItem = async ({
  npcId,
  itemId,
  quantity,
  playerId: playerIdOverride,
}: IBuyItemParams): Promise<void> => {
  const { baseUrl, playerId } = getShopApiEnv(playerIdOverride)

  const url = new URL(`/api/shop/${npcId}/buy`, baseUrl)

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      playerId,
      itemId,
      quantity,
    }),
  })

  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось купить предмет."),
    )
}
