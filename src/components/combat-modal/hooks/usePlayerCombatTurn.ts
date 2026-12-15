"use client"

import { useState, useCallback } from "react"
import type { IEncounter } from "../types"
import {
  playerCombatTurn,
  type IPlayerCombatTurnResult,
} from "../api/playerCombatTurn"

interface IUsePlayerCombatTurnParams {
  encounterId: string
  playerId?: string
  campaignId?: string
}

interface IUsePlayerCombatTurnResult {
  executeTurn: (playerAction: string) => Promise<IPlayerCombatTurnResult | null>
  loading: boolean
  error: string | null
}

export const usePlayerCombatTurn = ({
  encounterId,
  playerId,
  campaignId,
}: IUsePlayerCombatTurnParams): IUsePlayerCombatTurnResult => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const executeTurn = useCallback(
    async (playerAction: string): Promise<IPlayerCombatTurnResult | null> => {
      setLoading(true)
      setError(null)

      try {
        const result = await playerCombatTurn({
          encounterId,
          playerAction,
          playerId,
          campaignId,
        })
        return result
      } catch (err: unknown) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Не удалось выполнить ход игрока."
        setError(errorMessage)
        return null
      } finally {
        setLoading(false)
      }
    },
    [encounterId, playerId, campaignId],
  )

  return { executeTurn, loading, error }
}
