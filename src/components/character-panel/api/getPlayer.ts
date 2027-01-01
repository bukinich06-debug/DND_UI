import { getGuestPlayerId } from "@/components/shared/guest-session"
import type { IPlayer } from "../types"
import { apiFetch } from "@/components/shared/api"

interface IGetPlayerParams {
  signal?: AbortSignal
  playerId?: string
}

export const getPlayer = async ({
  signal,
  playerId: playerIdOverride,
}: IGetPlayerParams = {}): Promise<IPlayer> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const playerId = playerIdOverride || getGuestPlayerId()

  if (!baseUrl || !playerId)
    throw new Error("Не заданы переменные окружения для запроса игрока.")

  const url = new URL(`/api/players/${playerId}`, baseUrl)
  const res = await apiFetch(url, { signal })
  if (!res.ok) throw new Error("Не удалось получить данные игрока.")

  const data = (await res.json()) as IPlayer
  if (!data.id) throw new Error("Некорректный ответ данных игрока.")

  return data
}
