import type { ICampaignInfo, TimeOfDay } from "../types"

interface IApiCampaign {
  id: string
  name: string
  dayIndex?: number
  timeOfDay?: string
}

const VALID_TIMES = new Set<TimeOfDay>([
  "morning",
  "noon",
  "afternoon",
  "evening",
  "lateEvening",
  "midnight",
  "night",
])

export const getCampaign = async ({
  signal,
}: { signal?: AbortSignal } = {}): Promise<ICampaignInfo | null> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const campaignId = process.env.NEXT_PUBLIC_COMPANY_ID || process.env.NEXT_PUBLIC_CAMPAIGN_ID
  if (!baseUrl || !campaignId) return null

  const url = new URL(`/api/campaigns/${encodeURIComponent(campaignId)}`, baseUrl)
  const res = await fetch(url, { signal })
  if (!res.ok) return null

  const data = (await res.json()) as IApiCampaign
  const timeOfDay: TimeOfDay =
    data.timeOfDay && VALID_TIMES.has(data.timeOfDay as TimeOfDay)
      ? (data.timeOfDay as TimeOfDay)
      : "morning"

  return {
    id: data.id,
    name: data.name,
    dayIndex: typeof data.dayIndex === "number" && data.dayIndex > 0 ? data.dayIndex : 1,
    timeOfDay,
  }
}
