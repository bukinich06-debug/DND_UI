import { getShopApiEnv, readApiError } from "./env"
import { apiFetch } from "@/components/shared/api"

interface IBuyItemLine {
  itemId: string
  quantity: number
}

interface IBuyItemParams {
  npcId: string
  items: IBuyItemLine[]
  playerId?: string
}

interface IBuyItemResult {
  ok: boolean
  totalCostCp?: number
  playerCoinsCp?: number
  npcCoinsCp?: number
}

export const buyItem = async ({
  npcId,
  items,
  playerId: playerIdOverride,
}: IBuyItemParams): Promise<IBuyItemResult> => {
  const { baseUrl, playerId } = getShopApiEnv(playerIdOverride)

  const url = new URL(`/api/shop/${npcId}/buy`, baseUrl)

  const res = await apiFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      playerId,
      items,
    }),
  })

  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось купить предмет."))

  const data: unknown = await res.json().catch(() => null)
  if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: true }

  const body = data as Record<string, unknown>
  return {
    ok: body.ok !== false,
    totalCostCp:
      typeof body.totalCostCp === "number" ? body.totalCostCp : undefined,
    playerCoinsCp:
      typeof body.playerCoinsCp === "number" ? body.playerCoinsCp : undefined,
    npcCoinsCp:
      typeof body.npcCoinsCp === "number" ? body.npcCoinsCp : undefined,
  }
}
