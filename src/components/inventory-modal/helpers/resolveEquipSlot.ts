import type { IInventoryItem, EquipSlot } from "@/components/shared/types"
import { isRangedWeapon } from "./isRangedWeapon"

export const resolveEquipSlots = (item: IInventoryItem): EquipSlot[] => {
  if (item.kind === "armor") return ["armor"]
  if (item.kind === "shield") return ["offHand"]
  if (isRangedWeapon(item)) return ["ranged"]
  if (item.kind !== "weapon") return []
  if (item.isTwoHanded) return ["mainHand"]
  return ["mainHand", "offHand"]
}

export const resolveEquipSlot = (item: IInventoryItem): EquipSlot =>
  resolveEquipSlots(item)[0] ?? "mainHand"

export const canEquip = (item: IInventoryItem) =>
  !item.equipped &&
  item.qty === 1 &&
  (item.kind === "armor" || item.kind === "weapon" || item.kind === "shield")
