"use client"

import { useTranslations } from "next-intl"
import { DiceOverlay } from "@/components/shared/dice-overlay"
import type { useCheckDice } from "../hooks/useCheckDice"

interface ICheckDiceProps {
  dice: ReturnType<typeof useCheckDice>
}

export const CheckDice = ({ dice }: ICheckDiceProps) => {
  const t = useTranslations("center")
  const { check, roll, done, waiting, finish } = dice
  if (!check || !roll) return null

  const bonus = check.bonus >= 0 ? `+${check.bonus}` : `${check.bonus}`
  const total = roll.value + check.bonus
  const passed = total >= check.dc
  const badgeColor = passed
    ? "border-hp bg-hp/10 text-hp"
    : "border-accent bg-accent/10 text-red-400"

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[60] bg-black/40"
    >
      <DiceOverlay roll={roll} done={done} waiting={waiting} onDone={finish}>
        <div className="flex w-full max-w-sm flex-col items-center gap-2 border border-border bg-[#142014] px-4 py-3 text-center font-mono text-sm">
          <span className="font-medium text-system">{check.skillLabel}</span>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-foreground-dim">
            <span>{t("checkDc", { dc: check.dc })}</span>
            <span>{t("checkModifier", { bonus })}</span>
          </div>
          <div className="flex min-h-7 flex-wrap items-center justify-center gap-2.5">
            {done && (
              <>
                <span className="text-foreground">
                  {roll.value}
                  {bonus} = {total}
                </span>
                <span
                  className={`border px-2 py-0.5 font-sans font-medium ${badgeColor}`}
                >
                  {passed ? t("checkSuccess") : t("checkFailure")}
                </span>
              </>
            )}
          </div>
        </div>
      </DiceOverlay>
    </div>
  )
}
