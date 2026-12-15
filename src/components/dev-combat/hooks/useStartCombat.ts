"use client"

import { useEffect, useState } from "react"
import { getItems } from "@/components/inventory-modal/api/getItems"
import { getPlayer } from "@/components/character-panel/api/getPlayer"
import type { IPlayer } from "@/components/character-panel/types"
import type { IInventoryItem } from "@/components/shared/types"
import { startCombat } from "../api/startCombat"
import type { ICombatSession } from "../types"

interface IUseStartCombatResult {
  session: ICombatSession | null
  items: IInventoryItem[]
  player: IPlayer | null
  itemsLoading: boolean
  starting: boolean
  error: string | null
  start: (scenarioId: string) => Promise<void>
}

export const useStartCombat = (): IUseStartCombatResult => {
  const [session, setSession] = useState<ICombatSession | null>(null)
  const [items, setItems] = useState<IInventoryItem[]>([])
  const [player, setPlayer] = useState<IPlayer | null>(null)
  const [itemsLoading, setItemsLoading] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const start = async (scenarioId: string) => {
    if (!scenarioId.trim()) return
    setStarting(true)
    setError(null)
    try {
      setSession(await startCombat({ scenarioId }))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Не удалось начать бой.")
    } finally {
      setStarting(false)
    }
  }

  useEffect(() => {
    if (!session) return
    const controller = new AbortController()
    setItemsLoading(true)
    setItems([])
    setPlayer(null)

    Promise.all([
      getItems({ signal: controller.signal, playerId: session.playerId }),
      getPlayer({ signal: controller.signal, playerId: session.playerId }),
    ])
      .then(([nextItems, nextPlayer]) => {
        setItems(nextItems)
        setPlayer(nextPlayer)
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить героя для боя.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setItemsLoading(false)
      })

    return () => controller.abort()
  }, [session])

  return { session, items, player, itemsLoading, starting, error, start }
}
