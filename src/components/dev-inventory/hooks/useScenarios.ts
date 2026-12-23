"use client"

import { useEffect, useState } from "react"
import { getScenarios } from "../api/getScenarios"
import type { IInventoryScenario } from "../types"

interface IUseScenariosResult {
  scenarios: IInventoryScenario[]
  selected: IInventoryScenario | null
  selectedId: string
  setSelectedId: (id: string) => void
  loading: boolean
  error: string | null
}

export const useScenarios = (): IUseScenariosResult => {
  const [scenarios, setScenarios] = useState<IInventoryScenario[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getScenarios({ signal: controller.signal })
      .then((list) => {
        setScenarios(list)
        setSelectedId((id) => id || list[0]?.id || "")
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setScenarios([])
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить сценарии инвентаря.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const selected =
    scenarios.find((scenario) => scenario.id === selectedId) || null

  return { scenarios, selected, selectedId, setSelectedId, loading, error }
}
