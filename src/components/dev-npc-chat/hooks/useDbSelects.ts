"use client"

import { useEffect, useState } from "react"
import { getCampaigns } from "../api/getCampaigns"
import { getNpcs } from "../api/getNpcs"
import { getPlayers } from "../api/getPlayers"
import type { IOption } from "../types"

interface IUseDbSelectsResult {
  campaigns: IOption[]
  players: IOption[]
  npcs: IOption[]
  campaignId: string
  playerId: string
  npcId: string
  setCampaignId: (id: string) => void
  setPlayerId: (id: string) => void
  setNpcId: (id: string) => void
  loading: boolean
  error: string | null
}

export const useDbSelects = (enabled: boolean): IUseDbSelectsResult => {
  const [campaigns, setCampaigns] = useState<IOption[]>([])
  const [players, setPlayers] = useState<IOption[]>([])
  const [npcs, setNpcs] = useState<IOption[]>([])
  const [campaignId, setCampaignIdState] = useState("")
  const [playerId, setPlayerId] = useState("")
  const [npcId, setNpcId] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const setCampaignId = (id: string) => {
    setCampaignIdState(id)
    setPlayers([])
    setNpcs([])
    setPlayerId("")
    setNpcId("")
  }

  useEffect(() => {
    if (!enabled) return

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getCampaigns({ signal: controller.signal })
      .then((list) => {
        setCampaigns(list)
        setCampaignIdState((id) => id || list[0]?.id || "")
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setCampaigns([])
        setError(
          err instanceof Error ? err.message : "Не удалось загрузить кампании.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [enabled])

  useEffect(() => {
    if (!enabled || !campaignId) return

    const controller = new AbortController()
    setError(null)

    Promise.all([
      getPlayers({ campaignId, signal: controller.signal }),
      getNpcs({ campaignId, signal: controller.signal }),
    ])
      .then(([nextPlayers, nextNpcs]) => {
        setPlayers(nextPlayers)
        setNpcs(nextNpcs)
        setPlayerId((id) => id || nextPlayers[0]?.id || "")
        setNpcId((id) => id || nextNpcs[0]?.id || "")
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setPlayers([])
        setNpcs([])
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить игроков или NPC.",
        )
      })

    return () => controller.abort()
  }, [enabled, campaignId])

  return {
    campaigns,
    players,
    npcs,
    campaignId,
    playerId,
    npcId,
    setCampaignId,
    setPlayerId,
    setNpcId,
    loading,
    error,
  }
}
