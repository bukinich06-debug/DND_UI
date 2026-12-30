"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import type { ActionId } from "@/components/shared/types"

const PRIMARY_ACTIONS: ActionId[] = ["free", "talk", "inspect", "move"]
const SECONDARY_ACTIONS: ActionId[] = ["search", "stealth", "attack", "rest"]

interface IActionChipsProps {
  selected: ActionId
  onSelect: (id: ActionId) => void
}

export const ActionChips = ({ selected, onSelect }: IActionChipsProps) => {
  const t = useTranslations("center")
  const tActions = useTranslations("actions")
  const [moreOpen, setMoreOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const secondaryActive = SECONDARY_ACTIONS.includes(selected)

  useEffect(() => {
    if (!moreOpen) return
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMoreOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [moreOpen])

  return (
    <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
      <span className="mr-1 font-sans text-xs text-muted">{t("action")}</span>
      {PRIMARY_ACTIONS.map((id) => {
        const active = selected === id
        return (
          <button
            key={id}
            type="button"
            onClick={() => {
              setMoreOpen(false)
              if (active) return
              onSelect(id)
            }}
            className={`cursor-pointer border px-2.5 py-1 font-sans text-xs transition-colors ${
              active
                ? "border-gold bg-panel-alt text-foreground"
                : "border-border bg-transparent text-muted hover:border-border-light hover:bg-panel hover:text-foreground"
            }`}
          >
            {tActions(id)}
          </button>
        )
      })}

      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          className={`cursor-pointer border px-2.5 py-1 font-sans text-xs transition-colors ${
            secondaryActive
              ? "border-gold bg-panel-alt text-foreground"
              : "border-border bg-transparent text-muted hover:border-border-light hover:bg-panel hover:text-foreground"
          }`}
        >
          {secondaryActive ? `${tActions(selected)} ▾` : `${t("moreActions")} ▾`}
        </button>

        {moreOpen && (
          <div className="absolute bottom-full left-0 z-30 mb-1.5 min-w-[150px] border border-border-light bg-panel py-1 shadow-[0_12px_32px_rgba(0,0,0,0.7)]">
            {SECONDARY_ACTIONS.map((id) => {
              const active = selected === id
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setMoreOpen(false)
                    if (!active) onSelect(id)
                  }}
                  className={`block w-full cursor-pointer border-none px-3 py-1.5 text-left font-sans text-xs transition-colors ${
                    active
                      ? "bg-panel-alt text-gold"
                      : "bg-transparent text-foreground-dim hover:bg-panel-alt hover:text-foreground"
                  }`}
                >
                  {tActions(id)}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
