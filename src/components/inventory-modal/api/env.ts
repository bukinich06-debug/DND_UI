import { getGuestPlayerId } from "@/components/shared/guest-session"
export const getItemsApiEnv = (playerId?: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const id = playerId || getGuestPlayerId()
  if (!baseUrl || !id)
    throw new Error("Не заданы переменные окружения для запроса предметов.")
  return { baseUrl, playerId: id }
}

export const readApiError = async (res: Response, fallback: string) => {
  try {
    const data = (await res.json()) as { error?: string }
    if (data.error) return data.error
  } catch {
    /* ignore */
  }
  return fallback
}
