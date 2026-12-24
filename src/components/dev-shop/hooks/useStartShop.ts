"use client"

import { useState } from "react"
import { startShop } from "../api/startShop"
import type { IShopSession } from "../types"

type ModalKind = "shop" | "inventory" | null

interface IUseStartShopResult {
  session: IShopSession | null
  modal: ModalKind
  starting: boolean
  error: string | null
  applyPreset: (scenarioId: string) => Promise<void>
  openCurrentShop: () => void
  openInventory: () => void
  close: () => void
}

export const useStartShop = (): IUseStartShopResult => {
  const [session, setSession] = useState<IShopSession | null>(null)
  const [modal, setModal] = useState<ModalKind>(null)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applyPreset = async (scenarioId: string) => {
    if (!scenarioId.trim()) return
    setStarting(true)
    setError(null)
    try {
      setSession(await startShop({ scenarioId }))
      setModal("shop")
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Не удалось открыть магазин.",
      )
    } finally {
      setStarting(false)
    }
  }

  const openCurrentShop = () => {
    setError(null)
    if (!session) {
      setError("Сначала примените пресет, чтобы открыть текущий магазин.")
      return
    }
    setModal("shop")
  }

  const openInventory = () => {
    setError(null)
    if (!session) {
      setError("Сначала примените пресет, чтобы открыть инвентарь игрока.")
      return
    }
    setModal("inventory")
  }

  const close = () => setModal(null)

  return {
    session,
    modal,
    starting,
    error,
    applyPreset,
    openCurrentShop,
    openInventory,
    close,
  }
}
