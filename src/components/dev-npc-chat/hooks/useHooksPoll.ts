"use client"

import { useEffect, useState } from "react"
import { getHooks } from "../api/getHooks"
import type { IHookTurn } from "../types"

const POLL_MS = 1000
const POLL_MAX_MS = 60_000

const isTerminal = (status: string) =>
  status === "done" || status === "failed" || status === "complete"

interface IUseHooksPollParams {
  turnId: string | null
}

interface IUseHooksPollResult {
  turns: IHookTurn[]
  error: string | null
  clear: () => void
}

export const useHooksPoll = ({
  turnId,
}: IUseHooksPollParams): IUseHooksPollResult => {
  const [turns, setTurns] = useState<IHookTurn[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!turnId) return

    let cancelled = false
    const controller = new AbortController()
    const started = Date.now()

    setTurns((prev) => {
      if (prev.some((t) => t.turnId === turnId)) return prev
      return [
        ...prev,
        { turnId, status: "running", entries: [] },
      ]
    })

    const merge = (turn: IHookTurn) => {
      setTurns((prev) => {
        const without = prev.filter((t) => t.turnId !== turn.turnId)
        return [...without, turn]
      })
    }

    const poll = async () => {
      while (!cancelled && Date.now() - started < POLL_MAX_MS) {
        try {
          const turn = await getHooks({
            turnId,
            signal: controller.signal,
          })
          if (cancelled) return
          if (turn) {
            merge(turn)
            if (isTerminal(turn.status)) return
            if (
              turn.entries.length > 0 &&
              turn.entries.every((e) => isTerminal(e.status))
            )
              return
          }
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === "AbortError") return
          if (!cancelled)
            setError(
              err instanceof Error ? err.message : "Ошибка опроса hooks.",
            )
          return
        }
        await new Promise((resolve) => setTimeout(resolve, POLL_MS))
      }
    }

    void poll()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [turnId])

  const clear = () => {
    setTurns([])
    setError(null)
  }

  return { turns, error, clear }
}
