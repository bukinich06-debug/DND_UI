"use client"

import type { ICombatant } from "../../../types"
import { useTranslations } from "next-intl"
import { IconDice } from "@/components/shared/icon"
import { ActionEconomyIcons } from "../../../action-economy-icons"
import { outStatus } from "../helpers/outStatus"

interface IParticipantCardProps {
  combatant: ICombatant
  playerPositionFeet: number
}

export const ParticipantCard = ({ combatant, playerPositionFeet }: IParticipantCardProps) => {
  const t = useTranslations("combat")

  const hpPercent = Math.max(
    0,
    Math.min(100, (combatant.hp / combatant.maxHp) * 100),
  )

  const typeLabel = t(`type.${combatant.type}`)
  const isPlayer = combatant.type === "player"
  const isCurrentTurn = Boolean(combatant.isPlayerTurn)
  const isOut = combatant.isOut || (combatant.type === "monster" && combatant.hp <= 0)

  let distanceLabel = ""
  if (!isPlayer) {
    const positionDiff = combatant.positionFeet - playerPositionFeet
    const distance = Math.abs(positionDiff)
    if (positionDiff > 0) distanceLabel = t("positionAhead", { feet: distance })
    else if (positionDiff < 0) distanceLabel = t("positionBehind", { feet: distance })
    else distanceLabel = t("positionNearby")
  }

  const isUnconscious = isPlayer && combatant.hp === 0 && !combatant.isStable && !combatant.dead
  const isStable = isPlayer && combatant.isStable
  const isDead = isPlayer && combatant.dead
  const enemyOut = outStatus(combatant)

  let statusLabel = null
  let statusColor = ""

  if (isDead) {
    statusLabel = t("dead")
    statusColor = "text-red-500"
  } else if (isStable) {
    statusLabel = t("stable")
    statusColor = "text-yellow-500"
  } else if (isUnconscious) {
    statusLabel = t("unconscious")
    statusColor = "text-orange-500"
  } else if (enemyOut === "left") {
    statusLabel = t("leftFight")
    statusColor = "text-muted"
  } else if (enemyOut === "fallen") {
    statusLabel = t("fallen")
    statusColor = "text-red-500"
  }

  const turnLabel = isPlayer ? t("yourTurn") : t("currentTurn")

  let cardClass =
    "w-[200px] shrink-0 border bg-panel-alt p-3 md:w-auto md:min-w-0"
  if (isCurrentTurn) cardClass += " border-accent bg-accent/15 shadow-[0_0_0_1px_var(--color-accent)]"
  else cardClass += " border-border"
  if (isOut) cardClass += " opacity-40"

  return (
    <div className={cardClass} aria-current={isCurrentTurn ? "true" : undefined}>
      <div className="flex gap-2">
        <ActionEconomyIcons
          actionUsed={combatant.actionUsed}
          bonusActionUsed={combatant.bonusActionUsed}
          reactionUsed={combatant.reactionUsed}
          layout="col"
        />

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex items-start justify-between">
            <div className="flex-1">
              <div className="font-sans text-sm font-semibold text-foreground">
                {combatant.name}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-sans text-xs text-muted">{typeLabel}</span>
                <span
                  className="inline-flex items-center gap-1 font-mono text-xs text-muted"
                  title={t("initiative")}
                >
                  <span className="text-accent" aria-hidden>
                    <IconDice />
                  </span>
                  <span>{t("initiative")}</span>
                  <span className="text-foreground">{combatant.initiative}</span>
                </span>
              </div>
            </div>
            {isCurrentTurn && (
              <div className="ml-2 font-sans text-xs font-bold uppercase text-accent">
                {turnLabel}
              </div>
            )}
          </div>

          <div className="mb-1 flex items-center justify-between font-mono text-xs">
            <span className="text-muted">{t("hp")}</span>
            <span className="text-foreground">
              {combatant.hp} / {combatant.maxHp}
            </span>
          </div>

          <div className="mb-2 h-1.5 overflow-hidden bg-panel">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${hpPercent}%` }}
            />
          </div>

          {statusLabel && (
            <div className={`mb-2 font-sans text-xs font-semibold ${statusColor}`}>
              {statusLabel}
            </div>
          )}

          {isUnconscious && (
            <div className="mb-2 border-t border-border pt-2">
              <div className="mb-1 font-sans text-xs font-semibold text-muted">
                {t("deathSaves")}
              </div>
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                  <div className="font-mono text-[10px] text-muted">
                    {t("successes")}
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={`success-${i}`}
                        className={`h-3 w-3 rounded-full border ${
                          i < (combatant.deathSaveSuccess ?? 0)
                            ? "border-green-500 bg-green-500"
                            : "border-gray-600 bg-transparent"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="font-mono text-[10px] text-muted">
                    {t("failures")}
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2].map((i) => (
                      <div
                        key={`fail-${i}`}
                        className={`h-3 w-3 rounded-full border ${
                          i < (combatant.deathSaveFail ?? 0)
                            ? "border-red-500 bg-red-500"
                            : "border-gray-600 bg-transparent"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {!isPlayer && (
            <div className="font-mono text-xs text-muted">{distanceLabel}</div>
          )}
        </div>
      </div>
    </div>
  )
}
