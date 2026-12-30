"use client"

import { useTranslations } from "next-intl"
import type { IPlayerEntry } from "@/components/shared/types"

interface IPlayerEntryProps {
  entry: IPlayerEntry
}

export const PlayerEntry = ({ entry }: IPlayerEntryProps) => {
  const t = useTranslations("center")

  if (!entry.do && !entry.say) return null

  return (
    <div className="entry-fade-in mb-5 flex justify-end">
      <div className="max-w-[82%] border border-border-light bg-panel-alt px-4 py-2.5">
        <div className="mb-1 font-sans text-[11px] uppercase tracking-wider text-gold/80">
          {t("yourAction")}
        </div>
        {entry.do && (
          <p className="m-0 font-sans text-[15px] leading-[1.55] text-foreground">
            {entry.do}
          </p>
        )}
        {entry.say && (
          <p
            className={`m-0 font-sans text-[15px] leading-[1.55] text-foreground italic ${
              entry.do ? "mt-1.5" : ""
            }`}
          >
            &ldquo;{entry.say}&rdquo;
          </p>
        )}
      </div>
    </div>
  )
}
