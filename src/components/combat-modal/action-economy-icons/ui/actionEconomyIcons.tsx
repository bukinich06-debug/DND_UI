"use client"

import { useTranslations } from "next-intl"
import {
  IconAction,
  IconBonusAction,
  IconReaction,
} from "@/components/shared/icon"

interface IActionEconomyIconsProps {
  actionUsed: boolean
  bonusActionUsed: boolean
  reactionUsed: boolean
  layout?: "row" | "col"
}

export const ActionEconomyIcons = ({
  actionUsed,
  bonusActionUsed,
  reactionUsed,
  layout = "row",
}: IActionEconomyIconsProps) => {
  const t = useTranslations("combat.actionEconomy")

  const iconClass = (used: boolean) =>
    used ? "text-muted/40" : "text-accent"

  const title = (label: string, used: boolean) =>
    `${label}: ${used ? t("spent") : t("available")}`

  const rootClass =
    layout === "col" ? "flex flex-col gap-1.5" : "flex items-center gap-2"

  return (
    <div className={rootClass} aria-label={t("iconsLabel")}>
      <span
        className={iconClass(actionUsed)}
        title={title(t("action"), actionUsed)}
        aria-label={title(t("action"), actionUsed)}
      >
        <IconAction />
      </span>
      <span
        className={iconClass(bonusActionUsed)}
        title={title(t("bonusAction"), bonusActionUsed)}
        aria-label={title(t("bonusAction"), bonusActionUsed)}
      >
        <IconBonusAction />
      </span>
      <span
        className={iconClass(reactionUsed)}
        title={title(t("reaction"), reactionUsed)}
        aria-label={title(t("reaction"), reactionUsed)}
      >
        <IconReaction />
      </span>
    </div>
  )
}
