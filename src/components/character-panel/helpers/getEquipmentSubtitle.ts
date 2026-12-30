import type { IInventoryItem, IItemProperty } from "@/components/shared/types"

type TranslateDamageType = (damageType: string) => string

const getDamageString = (
  properties: Array<string | IItemProperty> | undefined,
  translateDamageType?: TranslateDamageType,
): string | null => {
  if (!properties) return null

  for (const prop of properties) {
    if (typeof prop === "string") continue
    if (prop.type === "damage" && prop.dice && prop.damageType) {
      const dmgLabel = translateDamageType
        ? translateDamageType(prop.damageType)
        : prop.damageType
      return `${prop.dice} ${dmgLabel}`
    }
  }

  return null
}

const getAcString = (
  properties: Array<string | IItemProperty> | undefined,
  acLabel = "КД",
): string | null => {
  if (!properties) return null

  for (const prop of properties) {
    const text = typeof prop === "string" ? prop : prop.text
    const acMatch = text.match(/AC\s*(\d+)/i) || text.match(/КД\s*(\d+)/i)
    if (acMatch) return `${acLabel} ${acMatch[1]}`
  }

  return null
}

export const getEquipmentSubtitle = (
  item: IInventoryItem,
  options?: {
    translateDamageType?: TranslateDamageType
    acLabel?: string
  },
): string | null => {
  if (item.kind === "armor" || item.kind === "shield")
    return getAcString(item.properties, options?.acLabel)
  if (item.kind === "weapon")
    return getDamageString(item.properties, options?.translateDamageType)
  return null
}
