"use client"

import { useTranslations } from "next-intl"
import type { IMasterReply, MasterVerdict } from "@/components/shared/types"

interface IMasterEntryProps {
  entry: IMasterReply
}

const VISIBLE_VERDICTS: Partial<
  Record<
    MasterVerdict,
    { key: "verdictDenied" | "verdictCheck"; cls: string }
  >
> = {
  denied: {
    key: "verdictDenied",
    cls: "border-combat/60 bg-combat/15 text-combat",
  },
  check: {
    key: "verdictCheck",
    cls: "border-gold/50 bg-gold/10 text-gold",
  },
}

export const MasterEntry = ({ entry }: IMasterEntryProps) => {
  const t = useTranslations("center")
  const say = entry.say.trim()
  if (!say) return null

  const badge = VISIBLE_VERDICTS[entry.verdict]

  return (
    <div className="entry-fade-in mb-5">
      <div className="mb-1.5 flex items-center gap-2">
        <span className="font-serif text-[15px] font-semibold tracking-wide text-gold">
          {t("masterLabel")}
        </span>
        {badge && (
          <span
            className={`border px-1.5 py-0.5 font-sans text-[10px] font-medium uppercase tracking-wider ${badge.cls}`}
          >
            {t(badge.key)}
          </span>
        )}
      </div>
      <p className="m-0 font-sans text-[15px] leading-[1.6] text-narration">
        {say}
      </p>
    </div>
  )
}
