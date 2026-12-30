"use client"

import { useTranslations } from "next-intl"
import { IconChevronRight } from "@/components/shared/icon"
import { usePlayerPlace } from "@/components/shared/player-place"
import { Section, SectionDivider } from "@/components/shared/section"
import type { ILocationMonster } from "@/components/shared/world-data"
import { NearbyList } from "../nearby-list"
import { QuestCard } from "../quest-card"
import { ExitsList } from "../exits-list/ui/exitsList"
import type { ISituationPanelProps } from "../types"

const groupMonsters = (monsters: ILocationMonster[]) => {
  const counts = new Map<string, number>()
  for (const m of monsters) {
    const trimmed = m.name.trim()
    const name = trimmed.replace(/\s+#?\d+$/, "").trim() || m.name
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }
  return Array.from(counts.entries()).map(([name, count]) =>
    count > 1 ? `${name} ×${count}` : name,
  )
}

export const SituationPanel = ({
  open,
  onToggle,
  locationEpoch,
  campaign,
  quests,
  monsters,
  combatState,
  loading: worldLoading,
  selectedNpcId,
  canAct = true,
  onSelectNpc,
  onMoveToExit,
  onOpenJournal,
}: ISituationPanelProps) => {
  const t = useTranslations("sidebar")
  const tTime = useTranslations("timeOfDay")
  const { name, loading, error } = usePlayerPlace(locationEpoch)

  let placeText = t("locationEmpty")
  if (loading) placeText = t("locationLoading")
  else if (error) placeText = t("locationError")
  else if (name) placeText = name

  const timeText = campaign
    ? t("dayTime", {
        day: campaign.dayIndex,
        time: tTime(campaign.timeOfDay),
      })
    : "…"

  const monsterGroups = groupMonsters(monsters)
  const inCombat = Boolean(combatState?.active)

  return (
    <aside
      className={`relative shrink-0 overflow-hidden border-l border-border bg-background transition-[width] duration-300 ease-in-out ${
        open ? "w-[292px]" : "w-0"
      }`}
    >
      {open && (
        <div className="scrollable h-full overflow-y-auto py-3.5">
          <Section
            title={t("situation")}
            leading={
              <button
                type="button"
                onClick={onToggle}
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center border border-border bg-panel text-muted hover:border-border-light hover:text-foreground"
              >
                <IconChevronRight />
              </button>
            }
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <span className="shrink-0 font-sans text-xs text-muted">
                  {t("location")}
                </span>
                <span
                  className={`text-right font-sans text-xs leading-snug ${
                    error ? "text-combat" : "text-foreground-dim"
                  }`}
                >
                  {placeText}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="shrink-0 font-sans text-xs text-muted">
                  {t("time")}
                </span>
                <span className="text-right font-sans text-xs text-gold">
                  {timeText}
                </span>
              </div>

              {/* Threat status pill */}
              <div className="mt-1">
                {inCombat && combatState ? (
                  <div className="border border-accent bg-accent/15 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-sans text-xs font-semibold text-accent">
                        <span className="size-2 animate-pulse rounded-full bg-accent" />
                        {t("threatCombat", { round: combatState.round })}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={combatState.openCombat}
                      className="mt-2 w-full cursor-pointer border border-accent bg-accent px-2.5 py-1.5 font-sans text-xs font-semibold text-white transition-colors hover:bg-accent-dim"
                    >
                      {t("openCombat")}
                    </button>
                  </div>
                ) : monsterGroups.length > 0 ? (
                  <div className="border border-gold/60 bg-gold/10 px-2.5 py-2">
                    <div className="flex items-center gap-1.5 font-sans text-xs font-medium text-gold">
                      <span className="size-1.5 rounded-full bg-gold" />
                      {t("threatMonsters")}
                    </div>
                    <div className="mt-1 font-sans text-xs text-foreground-dim">
                      {monsterGroups.join(", ")}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between border border-border bg-panel px-2.5 py-1.5">
                    <span className="font-sans text-xs text-muted">
                      {t("threat")}
                    </span>
                    <span className="font-sans text-xs text-foreground-dim">
                      {t("threatCalm")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </Section>

          <SectionDivider />

          <Section title={t("activeQuest")}>
            <QuestCard
              quests={quests}
              loading={worldLoading}
              onOpenJournal={onOpenJournal}
            />
          </Section>

          <SectionDivider />

          <Section title={t("nearby")}>
            <NearbyList
              locationEpoch={locationEpoch}
              selectedNpcId={selectedNpcId}
              onSelectNpc={onSelectNpc}
            />
          </Section>

          <SectionDivider />

          <Section title={t("exits")}>
            <ExitsList
              locationEpoch={locationEpoch}
              disabled={!canAct || inCombat}
              onMoveToExit={onMoveToExit}
            />
          </Section>
        </div>
      )}
    </aside>
  )
}
