"use client"

import { useEffect, useState } from "react"
import type { IInventoryItem } from "@/components/shared/types"
import { getItems } from "@/components/inventory-modal/api/getItems"

interface IUseCombatItemsParams {
  playerId?: string
  refreshKey?: string | null
}

interface IUseCombatItemsResult {
  items: IInventoryItem[]
  loading: boolean
}

// refreshKey: при смене значения (например, id начавшегося боя) предметы перезагружаются.
export const useCombatItems = ({
  playerId,
  refreshKey,
}: IUseCombatItemsParams = {}): IUseCombatItemsResult => {
  const [items, setItems] = useState<IInventoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()

    getItems({ signal: controller.signal, playerId })
      .then(setItems)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setItems([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [refreshKey, playerId])

  return { items, loading }
}
