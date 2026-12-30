import type { IQuest } from "@/components/shared/world-data"

export type QuestBadgeKind = "active" | "ready" | "done" | "failed"

export const getQuestBadgeKind = (quest: IQuest): QuestBadgeKind => {
  if (quest.status === "done") return "done"
  if (quest.status === "failed") return "failed"
  if (quest.progress) return "ready"
  return "active"
}

export const getQuestProgressKey = (
  progress: string | null,
): "poisoned" | "bait_placed" | "generic" | null => {
  if (!progress || !progress.trim()) return null
  if (progress === "poisoned") return "poisoned"
  if (progress === "bait_placed") return "bait_placed"
  return "generic"
}
