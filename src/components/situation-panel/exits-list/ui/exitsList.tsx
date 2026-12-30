"use client"

import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { getExits } from "@/components/adventure/composer/api/getExits"
import type { IComposerExit } from "@/components/adventure/composer/types"
import { IconChevronRight } from "@/components/shared/icon"

interface IExitsListProps {
  locationEpoch: number
  disabled: boolean
  onMoveToExit: (exitName: string) => void
}

export const ExitsList = ({
  locationEpoch,
  disabled,
  onMoveToExit,
}: IExitsListProps) => {
  const t = useTranslations("sidebar")
  const [exits, setExits] = useState<IComposerExit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    getExits({ signal: controller.signal })
      .then(setExits)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setExits([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [locationEpoch])

  if (loading) {
    return <div className="skeleton-block h-9 w-full" />
  }

  if (exits.length === 0) {
    return <div className="font-sans text-xs text-muted">{t("exitsEmpty")}</div>
  }

  return (
    <div className="flex flex-col gap-1.5">
      {exits.map((exit) => (
        <button
          key={exit.id}
          type="button"
          disabled={disabled}
          onClick={() => onMoveToExit(exit.name)}
          className="flex w-full cursor-pointer items-center justify-between gap-2 border border-border bg-panel px-2.5 py-2 text-left font-sans text-[13px] text-foreground-dim transition-colors hover:border-gold/50 hover:bg-panel-alt hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <span className="truncate">{exit.name}</span>
          <span className="shrink-0 text-muted">
            <IconChevronRight />
          </span>
        </button>
      ))}
    </div>
  )
}
