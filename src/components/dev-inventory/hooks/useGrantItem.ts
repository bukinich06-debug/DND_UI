"use client"

import { useState } from "react"
import type { ItemKind } from "@/components/shared/types"
import { createItem } from "../api/createItem"
import { grantItem } from "../api/grantItem"

interface IUseGrantItemParams {
  playerId?: string
  campaignId?: string
  onGranted: () => void
}

interface IUseGrantItemResult {
  catalogKey: string
  setCatalogKey: (value: string) => void
  quantity: string
  setQuantity: (value: string) => void
  customName: string
  setCustomName: (value: string) => void
  customKind: ItemKind
  setCustomKind: (value: ItemKind) => void
  customDescription: string
  setCustomDescription: (value: string) => void
  customWeight: string
  setCustomWeight: (value: string) => void
  busy: boolean
  error: string | null
  grantFromCatalog: () => Promise<void>
  createCustom: () => Promise<void>
}

export const useGrantItem = ({
  playerId,
  campaignId,
  onGranted,
}: IUseGrantItemParams): IUseGrantItemResult => {
  const [catalogKey, setCatalogKey] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [customName, setCustomName] = useState("")
  const [customKind, setCustomKind] = useState<ItemKind>("gear")
  const [customDescription, setCustomDescription] = useState("")
  const [customWeight, setCustomWeight] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const grantFromCatalog = async () => {
    if (!playerId || !catalogKey.trim()) return
    const qty = Number.parseInt(quantity, 10)
    setBusy(true)
    setError(null)
    try {
      await grantItem({
        playerId,
        key: catalogKey.trim(),
        quantity: Number.isInteger(qty) && qty > 0 ? qty : 1,
      })
      onGranted()
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Не удалось выдать предмет.",
      )
    } finally {
      setBusy(false)
    }
  }

  const createCustom = async () => {
    if (!playerId || !campaignId || !customName.trim() || !customDescription.trim())
      return
    const weightRaw = customWeight.trim()
    const weight = weightRaw === "" ? null : Number(weightRaw)
    if (weightRaw !== "" && !Number.isFinite(weight)) {
      setError("Вес должен быть числом.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      await createItem({
        campaignId,
        playerId,
        name: customName.trim(),
        kind: customKind,
        description: customDescription.trim(),
        weight,
      })
      onGranted()
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Не удалось создать предмет.",
      )
    } finally {
      setBusy(false)
    }
  }

  return {
    catalogKey,
    setCatalogKey,
    quantity,
    setQuantity,
    customName,
    setCustomName,
    customKind,
    setCustomKind,
    customDescription,
    setCustomDescription,
    customWeight,
    setCustomWeight,
    busy,
    error,
    grantFromCatalog,
    createCustom,
  }
}
