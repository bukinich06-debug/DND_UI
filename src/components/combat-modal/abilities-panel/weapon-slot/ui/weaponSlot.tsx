"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import type { ICombatant, IWeaponSlot } from "../../../types"
import type { IPlayer } from "@/components/character-panel/types"
import {
  nearestOutOfReachFeet,
  useWeaponTargets,
} from "../../../hooks/useWeaponTargets"
import { getAttackBonus } from "../../../helpers/getAttackBonus"
import { formatBonus, getDamageInfo } from "../../../helpers/formatWeaponStats"

interface IWeaponSlotProps {
  weapon: IWeaponSlot
  combatants: ICombatant[]
  playerId: string
  player: IPlayer | null
  onAttack: (targetName: string, weaponName: string) => void
  actionUsed: boolean
  isPlayerTurn: boolean
  isAnyActionInProgress: boolean
}

export const WeaponSlot = ({
  weapon,
  combatants,
  playerId,
  player,
  onAttack,
  actionUsed,
  isPlayerTurn,
  isAnyActionInProgress,
}: IWeaponSlotProps) => {
  const t = useTranslations("combat")
  const [selectedTargetId, setSelectedTargetId] = useState("")

  const availableTargets = useWeaponTargets({
    weapon,
    combatants,
    playerId,
  })

  const outOfReachFeet =
    availableTargets.length === 0
      ? nearestOutOfReachFeet({ weapon, combatants, playerId })
      : null

  const handleAttack = () => {
    if (!selectedTargetId) return

    const target = availableTargets.find((t) => t.id === selectedTargetId)
    if (!target) return

    onAttack(target.name, weapon.name)
  }

  const attackBonus = getAttackBonus(weapon, player)
  const damageInfo = getDamageInfo(weapon.properties)

  const isDisabled = !isPlayerTurn || actionUsed || isAnyActionInProgress

  return (
    <div className="min-w-0 border border-border bg-panel p-3 [overflow-wrap:anywhere]">
      <div className="mb-2 font-sans text-sm font-semibold text-foreground">
        {weapon.name}
      </div>

      {(attackBonus !== null || damageInfo) && (
        <div className="mb-2 font-sans text-xs text-muted">
          {attackBonus !== null && (
            <span>
              {formatBonus(attackBonus)} {t("toHit")}
            </span>
          )}
          {attackBonus !== null && damageInfo && <span> · </span>}
          {damageInfo && (
            <span>
              {damageInfo.dice} {t(`damageType.${damageInfo.damageType}`)}
            </span>
          )}
        </div>
      )}

      {availableTargets.length === 0 && (
        <p className="m-0 mb-2 font-sans text-xs text-muted">
          {outOfReachFeet !== null
            ? t("targetsOutOfReach", { feet: outOfReachFeet })
            : t("noTargets")}
        </p>
      )}

      {availableTargets.length > 0 && (
        <>
          <select
            value={selectedTargetId}
            onChange={(e) => setSelectedTargetId(e.target.value)}
            disabled={isDisabled}
            className="mb-2 w-full min-w-0 max-w-full border border-border bg-panel-alt p-2 font-sans text-xs text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="">{t("selectTarget")}</option>
            {availableTargets.map((target) => (
              <option key={target.id} value={target.id}>
                {target.name} ({target.feetFromPlayer} {t("feet")})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAttack}
            disabled={!selectedTargetId || isDisabled}
            className="w-full cursor-pointer border border-accent bg-accent px-3 py-2 font-sans text-xs font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
            title={
              !isPlayerTurn
                ? t("notYourTurn")
                : actionUsed
                  ? t("actionSpent")
                  : undefined
            }
          >
            {t("attack")}
          </button>
        </>
      )}
    </div>
  )
}
