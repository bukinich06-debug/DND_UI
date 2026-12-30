import type { IPurse } from "@/components/shared/types"
import { cpToPurse } from "../helpers/cpToPurse"

interface IGetCoinsParams {
  signal?: AbortSignal
  playerId?: string
  campaignId?: string
}

interface ICoinBalance {
  owner: {
    kind: string
    id: string
  }
  coinsCp: number
  coins: IPurse
}

export interface ICoinsResult {
  coins: IPurse
  coinsCp: number
}

export const getCoins = async ({
  signal,
  playerId: playerIdOverride,
  campaignId: campaignIdOverride,
}: IGetCoinsParams = {}): Promise<ICoinsResult> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const campaignId =
    campaignIdOverride || process.env.NEXT_PUBLIC_COMPANY_ID
  const playerId = playerIdOverride || process.env.NEXT_PUBLIC_PLAYER_ID

  if (!baseUrl || !campaignId || !playerId)
    throw new Error("Не заданы переменные окружения для запроса монет.")

  const url = new URL("/api/coins", baseUrl)
  url.searchParams.set("campaignId", campaignId)
  url.searchParams.set("playerId", playerId)

  const res = await fetch(url, { signal })
  if (!res.ok) throw new Error("Не удалось получить баланс монет.")

  const data = (await res.json()) as ICoinBalance
  if (!data.coins) throw new Error("Некорректный ответ баланса монет.")

  return { coins: cpToPurse(data.coinsCp), coinsCp: data.coinsCp }
}
