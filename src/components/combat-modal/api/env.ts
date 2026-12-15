interface ICombatApiIds {
  playerId?: string
  campaignId?: string
}

export const getCombatApiEnv = (ids?: ICombatApiIds) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const playerId = ids?.playerId || process.env.NEXT_PUBLIC_PLAYER_ID
  const campaignId = ids?.campaignId || process.env.NEXT_PUBLIC_COMPANY_ID
  if (!baseUrl || !playerId || !campaignId)
    throw new Error("Не заданы переменные окружения для боевого режима.")
  return { baseUrl, playerId, campaignId }
}
