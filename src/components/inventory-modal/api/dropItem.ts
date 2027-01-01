import { getItemsApiEnv, readApiError } from "./env"
import { apiFetch } from "@/components/shared/api"

interface IDropItemParams {
  itemId: string
  playerId?: string
}

export const dropItem = async ({ itemId, playerId: playerIdOverride }: IDropItemParams) => {
  const { baseUrl, playerId } = getItemsApiEnv(playerIdOverride)
  const url = new URL("/api/items/drop", baseUrl)
  const res = await apiFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemId, playerId }),
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось выбросить предмет."))
}
