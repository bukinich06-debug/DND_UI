"use client"

import { useEffect, useState } from "react"
import type { EquipSlot, IInventoryItem } from "@/components/shared/types"
import { dropItem } from "../api/dropItem"
import { equipItem } from "../api/equipItem"
import { getItems } from "../api/getItems"
import { unequipItem } from "../api/unequipItem"
import { resolveEquipSlot } from "../helpers/resolveEquipSlot"

interface IUseItemsParams {
  playerId?: string
  reloadToken?: number
}

interface IUseItemsResult {
  items: IInventoryItem[]
  loading: boolean
  error: string | null
  busy: boolean
  actionError: string | null
  clearActionError: () => void
  equip: (item: IInventoryItem, slot?: EquipSlot) => Promise<void>
  unequip: (item: IInventoryItem) => Promise<void>
  drop: (item: IInventoryItem) => Promise<void>
}

export const useItems = ({
  playerId,
  reloadToken = 0,
}: IUseItemsParams = {}): IUseItemsResult => {
  const [items, setItems] = useState<IInventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getItems({ signal: controller.signal, playerId })
      .then(setItems)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setItems([])
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось получить предметы игрока.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [playerId, reloadToken])

  const reload = async () => {
    setItems(await getItems({ playerId }))
  }

  const clearActionError = () => setActionError(null)

  const equip = async (item: IInventoryItem, slot?: EquipSlot) => {
    setBusy(true)
    setActionError(null)
    try {
      await equipItem({
        itemId: item.id,
        slot: slot ?? resolveEquipSlot(item),
      })
      await reload()
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Не удалось надеть предмет.",
      )
    } finally {
      setBusy(false)
    }
  }

  const unequip = async (item: IInventoryItem) => {
    setBusy(true)
    setActionError(null)
    try {
      await unequipItem({ itemId: item.id })
      await reload()
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Не удалось снять предмет.",
      )
    } finally {
      setBusy(false)
    }
  }

  const drop = async (item: IInventoryItem) => {
    setBusy(true)
    setActionError(null)
    try {
      await dropItem({ itemId: item.id, playerId })
      await reload()
    } catch (err: unknown) {
      setActionError(
        err instanceof Error ? err.message : "Не удалось выбросить предмет.",
      )
    } finally {
      setBusy(false)
    }
  }

  return {
    items,
    loading,
    error,
    busy,
    actionError,
    clearActionError,
    equip,
    unequip,
    drop,
  }
}
