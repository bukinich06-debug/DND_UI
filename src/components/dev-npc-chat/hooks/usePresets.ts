"use client"

import { useEffect, useState } from "react"
import { getPresets } from "../api/getPresets"
import type { INpcChatPreset } from "../types"

interface IUsePresetsResult {
  presets: INpcChatPreset[]
  selected: INpcChatPreset | null
  selectedId: string
  setSelectedId: (id: string) => void
  loading: boolean
  error: string | null
}

export const usePresets = (): IUsePresetsResult => {
  const [presets, setPresets] = useState<INpcChatPreset[]>([])
  const [selectedId, setSelectedId] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    getPresets({ signal: controller.signal })
      .then((list) => {
        setPresets(list)
        setSelectedId((id) => id || list[0]?.id || "")
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setPresets([])
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось загрузить пресеты NPC-чата.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const selected = presets.find((preset) => preset.id === selectedId) || null

  return { presets, selected, selectedId, setSelectedId, loading, error }
}
