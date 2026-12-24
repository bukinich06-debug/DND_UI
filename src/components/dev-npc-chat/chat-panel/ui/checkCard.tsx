"use client"

import { useTranslations } from "next-intl"
import { IconDice } from "@/components/shared/icon"
import { skillLabel } from "../../helpers/skillLabel"
import type { ICheckOutcome, IRequestedCheck } from "../../types"

interface ICheckCardProps {
  check: IRequestedCheck
  outcome?: ICheckOutcome
  busy: boolean
  onRoll: () => void
  onPass: () => void
  onFail: () => void
}

export const CheckCard = ({
  check,
  outcome,
  busy,
  onRoll,
  onPass,
  onFail,
}: ICheckCardProps) => {
  const t = useTranslations("devNpcChat")

  return (
    <div className="mb-3 border border-border bg-[#142014] px-3 py-3">
      <div className="mb-2 flex items-center gap-2">
        <span className="text-system">
          <IconDice />
        </span>
        <span className="font-sans text-sm font-semibold uppercase text-system">
          {t("checkTitle")}
        </span>
      </div>
      <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[13px] text-foreground-dim">
        <span>
          {t("checkSkill")}: {skillLabel(check.skill)}
        </span>
        <span>
          {t("checkDc")}: {check.dc}
        </span>
      </div>
      {check.reason && (
        <p className="m-0 mb-2 font-sans text-[13px] text-narration">
          {check.reason}
        </p>
      )}
      {outcome && (
        <p className="m-0 font-mono text-[13px] text-foreground">
          d20={outcome.roll}
          {outcome.modifier >= 0 ? `+${outcome.modifier}` : outcome.modifier} ={" "}
          {outcome.total}{" "}
          <span className={outcome.passed ? "text-hp" : "text-combat"}>
            {outcome.passed ? t("checkSuccess") : t("checkFail")}
          </span>
        </p>
      )}
      {!outcome && (
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onRoll}
            disabled={busy}
            className="cursor-pointer border border-accent bg-accent px-3 py-1.5 font-sans text-[13px] font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("rollD20")}
          </button>
          <button
            type="button"
            onClick={onPass}
            disabled={busy}
            className="cursor-pointer border border-system bg-panel px-3 py-1.5 font-sans text-[13px] text-system disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("forcePass")}
          </button>
          <button
            type="button"
            onClick={onFail}
            disabled={busy}
            className="cursor-pointer border border-combat bg-panel px-3 py-1.5 font-sans text-[13px] text-combat disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("forceFail")}
          </button>
        </div>
      )}
    </div>
  )
}
