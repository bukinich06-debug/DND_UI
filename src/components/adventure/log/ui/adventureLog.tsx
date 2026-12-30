"use client"

import type { ILogEntry } from "@/components/shared/types"
import { useTranslations } from "next-intl"
import { usePlayerPlace } from "@/components/shared/player-place"
import { useNearby } from "@/components/situation-panel/nearby-list/hooks/useNearby"
import { useLogScroll } from "../hooks/useLogScroll"
import { LogEntry } from "../log-entry"

interface IAdventureLogProps {
  entries: ILogEntry[]
  sending: boolean
  thinkingSpeaker: string | null
  onRoll: () => void
  rolling: boolean
  locationEpoch: number
  onQuickPrompt: (text: string) => void
  onQuickTalk: (npcId: string, npcName: string) => void
}

export const AdventureLog = ({
  entries,
  sending,
  thinkingSpeaker,
  onRoll,
  rolling,
  locationEpoch,
  onQuickPrompt,
  onQuickTalk,
}: IAdventureLogProps) => {
  const t = useTranslations("center")
  const logRef = useLogScroll(entries.length, sending)
  const { name: placeName, summary: placeSummary, loading: placeLoading } =
    usePlayerPlace(locationEpoch)
  const { npcs } = useNearby(locationEpoch)

  const showWelcome = entries.length === 0 && !sending

  return (
    <div ref={logRef} className="scrollable flex-1 px-8 pt-6 pb-4 lg:px-12">
      {showWelcome && (
        <div className="entry-fade-in mx-auto mt-6 max-w-[640px] border border-border bg-panel p-6 shadow-[0_12px_40px_rgba(0,0,0,0.4)]">
          {placeLoading ? (
            <div className="space-y-3">
              <div className="skeleton-block h-7 w-48" />
              <div className="skeleton-block h-4 w-full" />
              <div className="skeleton-block h-4 w-3/4" />
            </div>
          ) : (
            <>
              <div className="mb-1 font-sans text-[11px] uppercase tracking-widest text-gold">
                {t("welcomeLabel")}
              </div>
              <h2 className="m-0 font-serif text-2xl font-bold text-foreground">
                {placeName || t("locationEmpty")}
              </h2>
              {placeSummary && (
                <p className="mt-2.5 mb-0 font-sans text-[15px] leading-[1.6] text-narration">
                  {placeSummary}
                </p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onQuickPrompt(t("promptLookAroundText"))}
                  className="cursor-pointer border border-border-light bg-panel-alt px-3.5 py-2 font-sans text-xs text-foreground transition-colors hover:border-gold hover:text-gold"
                >
                  {t("promptLookAround")}
                </button>
                {npcs.slice(0, 2).map((row) => (
                  <button
                    key={row.npc.id}
                    type="button"
                    onClick={() => onQuickTalk(row.npc.id, row.npc.name)}
                    className="cursor-pointer border border-border-light bg-panel-alt px-3.5 py-2 font-sans text-xs text-foreground transition-colors hover:border-gold hover:text-gold"
                  >
                    {t("promptTalkTo", { name: row.npc.name })}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {entries.map((entry) => (
        <LogEntry
          key={entry.id}
          entry={entry}
          onRoll={onRoll}
          rolling={rolling}
        />
      ))}

      {sending && (
        <div className="entry-fade-in flex items-center gap-2.5 pb-2">
          <div className="flex items-center gap-1">
            <span className="thinking-dot size-1.5 rounded-full bg-gold" />
            <span className="thinking-dot thinking-dot-2 size-1.5 rounded-full bg-gold" />
            <span className="thinking-dot thinking-dot-3 size-1.5 rounded-full bg-gold" />
          </div>
          <span className="font-sans text-[13px] text-muted italic">
            {thinkingSpeaker
              ? t("thinkingNpc", { name: thinkingSpeaker })
              : t("thinking")}
          </span>
        </div>
      )}
    </div>
  )
}
