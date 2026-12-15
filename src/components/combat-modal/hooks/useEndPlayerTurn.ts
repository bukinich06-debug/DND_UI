"use client"

import { useState, useCallback } from "react"
import { endPlayerTurn, type IEndPlayerTurnResult } from "../api/endPlayerTurn"

interface IUseEndPlayerTurnParams {
  playerId?: string
  campaignId?: string
}

interface IUseEndPlayerTurnResult {
  endTurn: () => Promise<IEndPlayerTurnResult | null>
  loading: boolean
  error: string | null
}

export const useEndPlayerTurn = ({
  playerId,
  campaignId,
}: IUseEndPlayerTurnParams = {}): IUseEndPlayerTurnResult => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const endTurn =
    useCallback(async (): Promise<IEndPlayerTurnResult | null> => {
      setLoading(true)
      setError(null)

      try {
        const result = await endPlayerTurn({ playerId, campaignId })
        return result
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error ? err.message : "Не удалось завершить ход."
        setError(errorMessage)
        return null
      } finally {
        setLoading(false)
      }
    }, [playerId, campaignId])

  return { endTurn, loading, error }
}
