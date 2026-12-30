"use client"

import { useTranslations } from "next-intl"
import type { IQuest } from "@/components/shared/world-data"
import {
  getQuestBadgeKind,
  getQuestProgressKey,
  type QuestBadgeKind,
} from "@/components/journal-modal/helpers/questDisplay"

interface IQuestCardProps {
  quests: IQuest[]
  loading?: boolean
  onOpenJournal: () => void
}

const BADGE_CLASS: Record<QuestBadgeKind, string> = {
  active: "border-gold/50 bg-gold/10 text-gold",
  ready: "border-hp/60 bg-hp/15 text-hp",
  done: "border-hp/50 bg-hp/10 text-hp",
  failed: "border-combat/60 bg-combat/15 text-combat",
}

export const QuestCard = ({
  quests,
  loading,
  onOpenJournal,
}: IQuestCardProps) => {
  const t = useTranslations("sidebar")
  const tJournal = useTranslations("journal")

  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        <div className="skeleton-block h-16 w-full" />
      </div>
    )
  }

  const activeQuests = quests.filter((q) => q.status === "active")
  const doneCount = quests.filter((q) => q.status === "done").length

  if (activeQuests.length === 0) {
    return (
      <button
        type="button"
        onClick={onOpenJournal}
        className="w-full cursor-pointer border border-border bg-panel p-2.5 text-left transition-colors hover:border-border-light"
      >
        <div className="font-sans text-xs text-muted">
          {doneCount > 0
            ? t("questsAllDone", { count: doneCount })
            : t("questsEmpty")}
        </div>
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {activeQuests.map((quest) => {
        const badge = getQuestBadgeKind(quest)
        const progressKey = getQuestProgressKey(quest.progress)
        return (
          <button
            key={quest.id}
            type="button"
            onClick={onOpenJournal}
            className="w-full cursor-pointer border border-border bg-panel p-2.5 text-left transition-colors hover:border-gold/60 hover:bg-panel-alt"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-serif text-[15px] font-semibold leading-snug text-foreground">
                {quest.title}
              </span>
              <span
                className={`shrink-0 border px-1.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-wide ${BADGE_CLASS[badge]}`}
              >
                {tJournal(`status.${badge}`)}
              </span>
            </div>
            {progressKey && (
              <div className="mt-1.5 flex items-start gap-1.5 font-sans text-xs leading-snug text-foreground-dim">
                <span className="mt-1.5 inline-block size-1.5 shrink-0 rounded-full bg-gold" />
                <span>{tJournal(`progress.${progressKey}`)}</span>
              </div>
            )}
          </button>
        )
      })}
    </div>
  )
}
