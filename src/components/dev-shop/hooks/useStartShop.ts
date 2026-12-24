"use client"

import { useState } from "react"
import { startShop } from "../api/startShop"
import {
  TEST_SHOP_CAMPAIGN_ID,
  TEST_SHOP_NPC_ID,
  TEST_SHOP_PLAYER_ID,
  type IShopSession,
} from "../types"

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
    if (session) {
      setModal("shop")
      return
    }
    setSession({
      scenarioId: "current",
      campaignId: TEST_SHOP_CAMPAIGN_ID,
      playerId: TEST_SHOP_PLAYER_ID,
      npcId: TEST_SHOP_NPC_ID,
    })
    setModal("shop")
  }

  const openInventory = () => {
    setError(null)
    if (session) {
      setModal("inventory")
      return
    }
    setSession({
      scenarioId: "current",
      campaignId: TEST_SHOP_CAMPAIGN_ID,
      playerId: TEST_SHOP_PLAYER_ID,
      npcId: TEST_SHOP_NPC_ID,
    })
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
