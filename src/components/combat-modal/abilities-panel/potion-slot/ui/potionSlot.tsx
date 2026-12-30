"use client"

import { useTranslations } from "next-intl"

interface IPotionSlotProps {
  name?: string
  count: number
  bonusActionUsed: boolean
  isPlayerTurn: boolean
  isAnyActionInProgress?: boolean
  onDrink: () => void
}

export const PotionSlot = ({
  name,
  count,
  bonusActionUsed,
  isPlayerTurn,
  isAnyActionInProgress = false,
  onDrink,
}: IPotionSlotProps) => {
  const t = useTranslations("combat")

  const isDisabled = !isPlayerTurn || bonusActionUsed || isAnyActionInProgress

  return (
    <div className="min-w-0 border border-border bg-panel p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="truncate font-sans text-sm font-semibold text-foreground">
          {name || t("healingPotion")}
        </span>
        <span className="shrink-0 font-mono text-xs text-muted">×{count}</span>
      </div>

      <button
        type="button"
        onClick={onDrink}
        disabled={isDisabled}
        className="w-full cursor-pointer border border-accent bg-accent px-3 py-2 font-sans text-xs font-semibold text-white transition-colors hover:bg-accent-dim disabled:cursor-not-allowed disabled:opacity-50"
        title={
          !isPlayerTurn
            ? t("notYourTurn")
            : bonusActionUsed
              ? t("bonusActionSpent")
              : undefined
        }
      >
        {t("drink")}
      </button>
    </div>
  )
}
