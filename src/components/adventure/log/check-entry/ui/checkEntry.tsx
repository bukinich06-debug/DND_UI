"use client"

import { useTranslations } from "next-intl"
import type { ICheckEntry } from "@/components/shared/types"
import { IconDice } from "@/components/shared/icon"

interface ICheckEntryProps {
  entry: ICheckEntry
  onRoll: () => void
  rolling: boolean
}

export const CheckEntry = ({ entry, onRoll, rolling }: ICheckEntryProps) => {
  const t = useTranslations("center")
  const bonus = entry.bonus >= 0 ? `+${entry.bonus}` : `${entry.bonus}`
  const rolled = entry.d20 !== undefined
  const passed = Boolean(entry.passed)

  const boxClass = !rolled
    ? "border-gold/50 bg-panel"
    : passed
      ? "border-hp/60 bg-[#121f14]"
      : "border-accent/70 bg-[#231214]"

  const iconClass = !rolled
    ? "text-gold"
    : passed
      ? "text-hp"
      : "text-accent"

  const skillClass = !rolled
    ? "text-foreground"
    : passed
      ? "text-hp"
      : "text-accent"

  return (
    <div
      className={`entry-fade-in mb-5 flex flex-wrap items-center justify-between gap-3 border px-4 py-2.5 ${boxClass}`}
    >
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className={iconClass}>
          <IconDice />
        </span>
        <span className={`font-mono text-[13px] font-semibold ${skillClass}`}>
          {entry.skillLabel}
        </span>
        <span className="font-mono text-[13px] text-muted">
          ({bonus})
        </span>
        <span className="font-mono text-[13px] text-foreground-dim">
          {t("checkDc", { dc: entry.dc })}
        </span>
        {rolled && (
          <span className="font-mono text-[13px] font-medium text-foreground">
            · {entry.d20}
            {bonus} = {entry.total}
          </span>
        )}
      </div>

      {rolled ? (
        <span
          className={`border px-2 py-0.5 font-sans text-xs font-semibold uppercase tracking-wide ${
            passed
              ? "border-hp/60 bg-hp/15 text-hp"
              : "border-accent/70 bg-accent/20 text-[#ff7b89]"
          }`}
        >
          {passed ? t("checkSuccess") : t("checkFailure")}
        </span>
      ) : (
        <button
          type="button"
          onClick={onRoll}
          disabled={rolling}
          className="flex cursor-pointer items-center gap-1.5 border border-accent bg-accent px-3.5 py-1.5 font-sans text-xs font-semibold text-white transition-colors hover:bg-accent-dim disabled:cursor-not-allowed disabled:opacity-60"
        >
          <IconDice />
          {t("checkRollButton")}
        </button>
      )}
    </div>
  )
}
