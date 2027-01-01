import { getGuestCampaignId } from "@/components/shared/guest-session"
import type { IQuest, QuestStatus } from "../types"
import { apiFetch } from "@/components/shared/api"

interface IApiQuest {
  id: string
  title: string
  status: QuestStatus
  progress?: string | null
  locationId?: string | null
}

/**
 * Загружает квесты кампании БЕЗ спойлеров:
 * - скрывает квесты со статусом "available"
 * - никогда не пробрасывает DM-поле description
 */
export const getQuests = async ({
  signal,
}: { signal?: AbortSignal } = {}): Promise<IQuest[]> => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  const campaignId = getGuestCampaignId()
  if (!baseUrl || !campaignId) return []

  const url = new URL("/api/quests", baseUrl)
  url.searchParams.set("campaignId", campaignId)

  const res = await apiFetch(url, { signal })
  if (!res.ok) return []

  const data = (await res.json()) as IApiQuest[]
  if (!Array.isArray(data)) return []

  return data
    .filter(
      (q): q is IApiQuest & { status: Exclude<QuestStatus, "available"> } =>
        q.status === "active" || q.status === "done" || q.status === "failed",
    )
    .map((q) => ({
      id: q.id,
      title: q.title,
      status: q.status,
      progress: q.progress ?? null,
      locationId: q.locationId ?? null,
    }))
}
