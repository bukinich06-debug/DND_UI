"use client"

import { useEffect, useState } from "react"
import { getScenarios } from "../api/getScenarios"
import type { ICatalogEntry, IInventoryScenario } from "../types"

interface IUseScenariosResult {
  scenarios: IInventoryScenario[]
  catalog: ICatalogEntry[]
  selected: IInventoryScenario | null
  selectedId: string
  setSelectedId: (id: string) => void
  loading: boolean
  error: string | null
}

export const useScenarios = (): IUseScenariosResult => {
  const [scenarios, setScenarios] = useState<IInventoryScenario[]>([])
  const [catalog, setCatalog] = useState<ICatalogEntry[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getScenarios({ signal: controller.signal })
      .then((data) => {
        setScenarios(data.scenarios)
        setCatalog(data.catalog)
        setSelectedId((id) => id || data.scenarios[0]?.id || "")
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setScenarios([])
        setCatalog([])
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

  return {
    scenarios,
    catalog,
    selected,
    selectedId,
    setSelectedId,
    loading,
    error,
  }
}
