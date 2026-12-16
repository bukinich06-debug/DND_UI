"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import type { IEncounter, IEndedCombat } from "../types"
import { getEncounter } from "../api/getEncounter"

const POLL_INTERVAL_MS = 3000

interface IUseEncounterParams {
  playerId?: string
  campaignId?: string
}

interface IUseEncounterResult {
  encounter: IEncounter | null
  loading: boolean
  error: string | null
  networkError: boolean
  setEncounter: (encounter: IEncounter | null) => void
  bumpVersion: () => void
  pauseUpdates: () => void
  resumeUpdates: () => void
  pollOutcome: IEndedCombat | null
}

export const useEncounter = ({
  playerId,
  campaignId,
}: IUseEncounterParams = {}): IUseEncounterResult => {
  const [encounter, setEncounterState] = useState<IEncounter | null>(null)
  const [pollOutcome, setPollOutcome] = useState<IEndedCombat | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [networkError, setNetworkError] = useState(false)
  const versionRef = useRef(0)
  const pausedRef = useRef(false)

  const bumpVersion = useCallback(() => {
    versionRef.current++
  }, [])

  const pauseUpdates = useCallback(() => {
    pausedRef.current = true
    versionRef.current++
  }, [])

  const resumeUpdates = useCallback(() => {
    pausedRef.current = false
  }, [])

  const setEncounter = useCallback((encounter: IEncounter | null) => {
    versionRef.current++
    setEncounterState(encounter)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let timeoutId: NodeJS.Timeout | null = null

    const poll = async () => {
      if (pausedRef.current) {
        if (!controller.signal.aborted) timeoutId = setTimeout(poll, POLL_INTERVAL_MS)
        return
      }

      const currentVersion = ++versionRef.current

      try {
        const data = await getEncounter({
          signal: controller.signal,
          playerId,
          campaignId,
        })

        if (pausedRef.current || currentVersion !== versionRef.current) return

        const isActive =
          data.hasActiveEncounter && Boolean(data.encounter?.active)

        if (isActive && data.encounter) {
          setEncounterState(data.encounter)
          setPollOutcome(null)
        } else {
          setEncounterState(null)
          const ended =
            data.encounter && !data.encounter.active && data.encounterResult
              ? {
                  encounterId: data.encounter.id,
                  result: data.encounterResult,
                }
              : null
          setPollOutcome(ended)
        }
        setError(null)
        setNetworkError(false)
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return

        if (pausedRef.current || currentVersion !== versionRef.current) return

        setNetworkError(true)
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось получить данные боя.",
        )
      } finally {
        if (!controller.signal.aborted) {
          if (currentVersion === versionRef.current) {
            setLoading(false)
          }
          timeoutId = setTimeout(poll, POLL_INTERVAL_MS)
        }
      }
    }

    poll()

    return () => {
      controller.abort()
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [playerId, campaignId])

  return {
    encounter,
    loading,
    error,
    networkError,
    setEncounter,
    bumpVersion,
    pauseUpdates,
    resumeUpdates,
    pollOutcome,
  }
}
