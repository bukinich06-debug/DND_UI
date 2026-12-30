import type { IInventoryItem, ItemCategory } from "@/components/shared/types"
import type { IApiItem } from "../types"

const kindToCategory = (kind: IApiItem["kind"]): ItemCategory => {
  if (kind === "weapon") return "weapons"
  if (kind === "armor" || kind === "shield") return "armor"
  if (kind === "consumable") return "consumables"
  if (kind === "key") return "quest"
  return "other"
}

export const mapItem = (item: IApiItem): IInventoryItem => {
  return {
    id: item.id,
    name: item.name,
    kind: item.kind,
    category: kindToCategory(item.kind),
    qty: item.quantity,
    description: item.description,
    weight: item.weight ?? 0,
    rarity: item.rarity ?? undefined,
    equipped: item.equipSlot != null,
    equipSlot: item.equipSlot ?? undefined,
    isTwoHanded: item.properties?.some((p) => p.type === "twoHanded") ?? false,
    valueCp: item.valueCp ?? undefined,
    catalogKey: item.catalogKey ?? undefined,
    // Keep full structured props (type/normal/long/dice/damageType). Never strip to text-only.
    properties: item.properties?.length ? item.properties : undefined,
  }
}
