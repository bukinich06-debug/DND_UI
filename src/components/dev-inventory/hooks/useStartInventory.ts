"use client"

import { useState } from "react"
import { startInventory } from "../api/startInventory"
import type { IInventorySession } from "../types"

interface IUseStartInventoryResult {
  session: IInventorySession | null
  open: boolean
  starting: boolean
  error: string | null
  start: (scenarioId: string) => Promise<void>
  close: () => void
}

export const useStartInventory = (): IUseStartInventoryResult => {
  const [session, setSession] = useState<IInventorySession | null>(null)
  const [open, setOpen] = useState(false)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const start = async (scenarioId: string) => {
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

  const close = () => setOpen(false)

  return { session, open, starting, error, start, close }
}
