"use client"

import { useState } from "react"
import { startInventory } from "../api/startInventory"
import {
  TEST_INVENTORY_CAMPAIGN_ID,
  TEST_INVENTORY_PLAYER_ID,
  type IInventorySession,
} from "../types"

interface IUseStartInventoryResult {
  session: IInventorySession | null
  open: boolean
  starting: boolean
  error: string | null
  applyPreset: (scenarioId: string) => Promise<void>
  openCurrent: () => void
  close: () => void
}

export const useStartInventory = (): IUseStartInventoryResult => {
  const [session, setSession] = useState<IInventorySession | null>(null)
  const [open, setOpen] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applyPreset = async (scenarioId: string) => {
    if (!scenarioId.trim()) return
    setStarting(true)
    setError(null)
    try {
      setSession(await startInventory({ scenarioId }))
      setOpen(true)
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Не удалось открыть инвентарь.",
      )
    } finally {
      setStarting(false)
    }
  }

  const openCurrent = () => {
    setError(null)
    if (session) {
      setOpen(true)
      return
    }
    setSession({
      scenarioId: "current",
      campaignId: TEST_INVENTORY_CAMPAIGN_ID,
      playerId: TEST_INVENTORY_PLAYER_ID,
    })
    setOpen(true)
  }

  const close = () => setOpen(false)

  return { session, open, starting, error, applyPreset, openCurrent, close }
}
