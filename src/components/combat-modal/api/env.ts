import { getGuestCampaignId, getGuestPlayerId } from "@/components/shared/guest-session"

interface ICombatApiIds {
  playerId?: string
  campaignId?: string
}

export const getCombatApiEnv = (ids?: ICombatApiIds) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const playerId = ids?.playerId || getGuestPlayerId()
  const campaignId = ids?.campaignId || getGuestCampaignId()
  if (!baseUrl || !playerId || !campaignId)
    throw new Error("Не заданы переменные окружения для боевого режима.")
  return { baseUrl, playerId, campaignId }
}
