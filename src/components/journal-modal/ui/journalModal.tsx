"use client"

import { useTranslations } from "next-intl"
import { IconBook, IconX } from "@/components/shared/icon"
import type { IQuest } from "@/components/shared/world-data"
import {
  getQuestBadgeKind,
  getQuestProgressKey,
  type QuestBadgeKind,
} from "../helpers/questDisplay"

interface IJournalModalProps {
  quests: IQuest[]
  onClose: () => void
}

const BADGE_CLASS: Record<QuestBadgeKind, string> = {
  active: "border-gold/50 bg-gold/10 text-gold",
  ready: "border-hp/60 bg-hp/15 text-hp",
  done: "border-hp/50 bg-hp/10 text-hp",
  failed: "border-combat/60 bg-combat/15 text-combat",
}

export const JournalModal = ({ quests, onClose }: IJournalModalProps) => {
  const t = useTranslations("journal")

  const active = quests.filter((q) => q.status === "active")
  const done = quests.filter((q) => q.status === "done")
  const failed = quests.filter((q) => q.status === "failed")

  const sections: Array<{
    key: "active" | "done" | "failed"
    items: IQuest[]
  }> = [
    { key: "active", items: active },
    { key: "done", items: done },
    { key: "failed", items: failed },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-6 backdrop-blur-[4px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[82vh] w-full max-w-[640px] flex-col overflow-hidden border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="text-gold">
              <IconBook />
            </span>
            <h2 className="m-0 font-serif text-2xl font-bold tracking-wide text-foreground">
              {t("title")}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center border border-border bg-transparent text-muted hover:border-border-light hover:text-foreground"
            aria-label={t("close")}
          >
            <IconX />
          </button>
        </div>

        <div className="scrollable flex-1 space-y-6 px-6 py-5">
          {quests.length === 0 ? (
            <div className="border border-border bg-panel-alt px-4 py-8 text-center">
              <p className="m-0 font-sans text-sm text-muted">{t("empty")}</p>
            </div>
          ) : (
            sections.map(({ key, items }) => {
              if (items.length === 0) return null
              return (
                <section key={key}>
                  <h3 className="m-0 mb-2.5 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
                    {t(`sections.${key}`)} ({items.length})
                  </h3>
                  <div className="flex flex-col gap-2.5">
                    {items.map((quest) => {
                      const badge = getQuestBadgeKind(quest)
                      const progressKey = getQuestProgressKey(quest.progress)
                      return (
                        <div
                          key={quest.id}
                          className="border border-border bg-panel-alt px-4 py-3"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-serif text-lg font-semibold text-foreground">
                              {quest.title}
                            </span>
                            <span
                              className={`border px-2 py-0.5 font-sans text-[11px] font-medium uppercase tracking-wide ${BADGE_CLASS[badge]}`}
                            >
                              {t(`status.${badge}`)}
                            </span>
                          </div>
                          {progressKey && quest.status === "active" && (
                            <p className="mt-1.5 mb-0 flex items-center gap-2 font-sans text-[13px] text-foreground-dim">
                              <span className="inline-block size-1.5 shrink-0 rounded-full bg-gold" />
                              {t(`progress.${progressKey}`)}
                            </p>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </section>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
