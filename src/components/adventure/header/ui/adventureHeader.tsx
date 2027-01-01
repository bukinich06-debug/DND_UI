"use client"

import { useTranslations } from "next-intl"
import { IconBook, IconMap } from "@/components/shared/icon"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import { usePlayerPlace } from "@/components/shared/player-place"
import type { ICampaignInfo } from "@/components/shared/world-data"
import { useGuestActions } from "../hooks/useGuestActions"

interface IAdventureHeaderProps {
  onWorld: () => void
  onJournal: () => void
  locationEpoch: number
  campaign: ICampaignInfo | null
  busy?: boolean
}

export const AdventureHeader = ({
  onWorld,
  onJournal,
  locationEpoch,
  campaign,
  busy = false,
}: IAdventureHeaderProps) => {
  const t = useTranslations("center")
  const tNav = useTranslations("nav")
  const tSidebar = useTranslations("sidebar")
  const tTime = useTranslations("timeOfDay")
  const tGuest = useTranslations("guest")
  const { name, summary, loading, error } = usePlayerPlace(locationEpoch)
  const guest = useGuestActions()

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

  const restartDisabled = busy || guest.restarting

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
        {guest.isGuest && (
          <>
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => guest.setConfirmOpen(!guest.confirmOpen)}
                disabled={restartDisabled}
                title={busy ? tGuest("restartBusy") : tGuest("restart")}
                className="flex shrink-0 cursor-pointer items-center whitespace-nowrap border border-border bg-panel px-2.5 py-1.5 font-sans text-xs text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {tGuest("restart")}
              </button>
              {guest.confirmOpen && (
                <div className="absolute top-full right-0 z-30 mt-2 w-[260px] border border-border-light bg-panel p-3 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
                  <p className="m-0 font-sans text-[13px] leading-snug text-foreground">
                    {tGuest("restartConfirm")}
                  </p>
                  {guest.restartError && (
                    <p role="alert" className="mt-2 mb-0 font-sans text-xs text-combat">
                      {tGuest("restartFailed")}
                    </p>
                  )}
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => guest.setConfirmOpen(false)}
                      disabled={guest.restarting}
                      className="cursor-pointer border border-border bg-transparent px-2.5 py-1 font-sans text-xs text-muted hover:text-foreground"
                    >
                      {tGuest("cancel")}
                    </button>
                    <button
                      type="button"
                      onClick={() => void guest.restart()}
                      disabled={restartDisabled}
                      className="cursor-pointer border border-gold/70 bg-gold/15 px-2.5 py-1 font-sans text-xs text-foreground hover:bg-gold/25 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {guest.restarting ? tGuest("restarting") : tGuest("restartYes")}
                    </button>
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => void guest.copyLink()}
              title={tGuest("copyLink")}
              aria-label={tGuest("copyLink")}
              className="flex size-[30px] shrink-0 cursor-pointer items-center justify-center border border-border bg-panel text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
              </svg>
            </button>
          </>
        )}
      </div>
      {(guest.copied || guest.copyFailed) && (
        <div className="toast-in fixed top-16 right-6 z-40 flex max-w-[340px] items-center gap-2.5 border border-gold/60 bg-panel px-3.5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
          <span className="size-2 shrink-0 rounded-full bg-gold" />
          <span className="flex-1 font-sans text-[13px] leading-snug text-foreground">
            {guest.copied ? tGuest("linkCopied") : tGuest("linkCopyFailed")}
          </span>
        </div>
      )}
    </header>
  )
}
