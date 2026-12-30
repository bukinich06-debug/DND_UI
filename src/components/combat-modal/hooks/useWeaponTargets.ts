"use client"

import type { ICombatant, IWeaponSlot } from "../types"

interface IUseWeaponTargetsParams {
  weapon: IWeaponSlot
  combatants: ICombatant[]
  playerId: string
}

const isCombatDebug = () =>
  typeof window !== "undefined" && localStorage.getItem("combatDebug") === "1"

export const useWeaponTargets = ({
  weapon,
  combatants,
  playerId,
}: IUseWeaponTargetsParams): ICombatant[] => {
  const maxRange = getWeaponRange(weapon)

  if (isCombatDebug()) {
    console.log("[useWeaponTargets]", weapon.name)
    console.log(
      "  rangeProperty:",
      weapon.properties.find((p) => p.type === "range"),
    )
    console.log("  maxRange:", maxRange)
    console.log(
      "  combatants distances:",
      combatants.map((c) => `${c.name}: ${c.feetFromPlayer}ft`),
    )
  }

  const targets = combatants.filter((c) => {
    if (c.id === playerId) return false
    if (c.type !== "monster") return false
    if (c.feetFromPlayer === undefined) return false
    if (c.feetFromPlayer > maxRange) return false
    if (c.hp <= 0) return false
    if (c.isOut) return false
    return true
  })

  if (isCombatDebug()) {
    console.log(
      "  filtered targets:",
      targets.map((t) => t.name),
    )
  }

  return targets
}

export const getWeaponRange = (weapon: IWeaponSlot): number => {
  const rangeProperty = weapon.properties.find((p) => p.type === "range")
  return rangeProperty?.normal ?? 5
}

// Дистанция до ближайшего живого врага, если он есть и дальше дальности оружия.
export const nearestOutOfReachFeet = ({
  weapon,
  combatants,
  playerId,
}: IUseWeaponTargetsParams): number | null => {
  const maxRange = getWeaponRange(weapon)
  const distances = combatants
    .filter(
      (c) =>
        c.id !== playerId &&
        c.type === "monster" &&
        c.feetFromPlayer !== undefined &&
        c.hp > 0 &&
        !c.isOut,
    )
    .map((c) => c.feetFromPlayer)

  if (distances.length === 0) return null
  const nearest = Math.min(...distances)
  if (nearest <= maxRange) return null
  return nearest
}
