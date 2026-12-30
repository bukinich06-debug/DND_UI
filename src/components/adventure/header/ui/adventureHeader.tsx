"use client"

import { useTranslations } from "next-intl"
import { IconBook, IconMap } from "@/components/shared/icon"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { usePlayerPlace } from "@/components/shared/player-place"
import type { ICampaignInfo } from "@/components/shared/world-data"

interface IAdventureHeaderProps {
  onWorld: () => void
  onJournal: () => void
  locationEpoch: number
  campaign: ICampaignInfo | null
}

export const AdventureHeader = ({
  onWorld,
  onJournal,
  locationEpoch,
  campaign,
}: IAdventureHeaderProps) => {
  const t = useTranslations("center")
  const tNav = useTranslations("nav")
  const tSidebar = useTranslations("sidebar")
  const tTime = useTranslations("timeOfDay")
  const { name, summary, loading, error } = usePlayerPlace(locationEpoch)

  let title = t("locationEmpty")
  if (loading) title = t("locationLoading")
  else if (error) title = t("locationError")
  else if (name) title = name

  let placeBit = ""
  if (loading) placeBit = t("locationLoading")
  else if (error) placeBit = t("locationError")
  else if (summary) placeBit = summary

  const timePart = campaign
    ? tSidebar("dayTime", {
        day: campaign.dayIndex,
        time: tTime(campaign.timeOfDay),
      })
    : null

  const situationLine = [timePart, placeBit].filter(Boolean).join(" · ")

  return (
    <header className="flex shrink-0 flex-wrap items-start justify-between gap-x-4 gap-y-2 border-b border-border bg-background/80 px-6 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h1
            className={`m-0 min-w-0 font-serif text-[26px] font-bold leading-tight tracking-wide ${
              error ? "text-combat" : "text-foreground"
            }`}
          >
            {title}
          </h1>
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-border bg-panel px-2.5 py-0.5 font-sans text-xs text-muted">
            <span className="inline-block size-1.5 shrink-0 animate-pulse rounded-full bg-system" />
            {t("aiDmActive")}
          </span>
        </div>
        {situationLine && (
          <p className="mt-1 mb-0 font-sans text-[13px] leading-snug text-muted">
            {situationLine}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 pt-0.5">
        <LanguageSwitcher />
        <button
          type="button"
          onClick={onJournal}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border border-border bg-panel px-2.5 py-1.5 font-sans text-xs text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground"
        >
          <IconBook /> {tNav("journal")}
        </button>
        <button
          type="button"
          onClick={onWorld}
          className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border border-border bg-panel px-2.5 py-1.5 font-sans text-xs text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground"
        >
          <IconMap /> {tNav("world")}
        </button>
      </div>
    </header>
  )
}
