"use client"

import { useEffect, useState } from "react"
import { getState } from "../api/getState"
import type { INpcChatSession, INpcChatTestState } from "../types"

interface IUseNpcStateParams {
  session: INpcChatSession | null
  reloadToken: number
}

interface IUseNpcStateResult {
  state: INpcChatTestState | null
  loading: boolean
  error: string | null
  setState: (state: INpcChatTestState | null) => void
}

export const useNpcState = ({
  session,
  reloadToken,
}: IUseNpcStateParams): IUseNpcStateResult => {
  const [state, setState] = useState<INpcChatTestState | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session) {
      setState(null)
      setError(null)
      setLoading(false)
      return
    }

    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getState({
      campaignId: session.campaignId,
      npcId: session.npcId,
      playerId: session.playerId,
      signal: controller.signal,
    })
      .then((next) => setState(next))
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить состояние NPC.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [session, reloadToken])

  return { state, loading, error, setState }
}
