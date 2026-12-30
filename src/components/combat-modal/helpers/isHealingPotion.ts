import type { IInventoryItem } from "@/components/shared/types"

const hasProperties = (item: IInventoryItem) =>
  Boolean(item.properties && item.properties.length > 0)

const hasHealProperty = (item: IInventoryItem) =>
  (item.properties ?? []).some((prop) =>
    typeof prop === "string" ? prop === "heal" : prop.type === "heal",
  )

// Запасной вариант, только если у предмета нет свойств: ключ каталога или название.
const looksLikeHealing = (item: IInventoryItem) => {
  if (item.catalogKey) return /healing/i.test(item.catalogKey)
  const name = item.name.toLowerCase()
  return name.includes("леч") || name.includes("heal")
}

export const isHealingPotion = (item: IInventoryItem): boolean => {
  if (item.kind !== "consumable") return false
  if (hasProperties(item)) return hasHealProperty(item)
  return looksLikeHealing(item)
}
