"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { formatJson } from "../../helpers/formatJson"
import { hookStatusColor } from "../../helpers/badgeColor"
import type { IHookTurn } from "../../types"

interface IHooksTabProps {
  turns: IHookTurn[]
}

export const HooksTab = ({ turns }: IHooksTabProps) => {
  const t = useTranslations("devNpcChat")
  const [open, setOpen] = useState<Record<string, boolean>>({})

  if (turns.length === 0)
    return <p className="m-0 text-sm text-muted">{t("hooksEmpty")}</p>

  return (
    <div className="flex flex-col gap-3">
      {[...turns].reverse().map((turn) => (
        <section key={turn.turnId} className="border border-border bg-background">
          <div className="flex items-center justify-between gap-2 border-b border-border px-2.5 py-2">
            <span className="font-mono text-[11px] text-muted">
              {t("turnId")}: {turn.turnId.slice(0, 8)}…
            </span>
            <span
              className={`font-mono text-[11px] uppercase ${hookStatusColor(turn.status)}`}
            >
              {turn.status}
            </span>
          </div>
          {turn.entries.length === 0 && (
            <p className="m-0 px-2.5 py-3 text-sm text-muted">{t("hooksRunning")}</p>
          )}
          <ul className="m-0 flex list-none flex-col gap-2 p-2.5">
            {turn.entries.map((entry, index) => {
              const key = `${turn.turnId}-${entry.hook}-${index}`
              const expanded = open[key] ?? false
              return (
                <li key={key} className="border border-border-light bg-panel px-2.5 py-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpen((prev) => ({ ...prev, [key]: !expanded }))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 border-none bg-transparent p-0 text-left"
                  >
                    <span className="font-sans text-[13px] font-semibold text-foreground">
                      {entry.hook}
                    </span>
                    <span
                      className={`font-mono text-[11px] uppercase ${hookStatusColor(entry.status)}`}
                    >
                      {entry.status}
                      {typeof entry.durationMs === "number"
                        ? ` · ${entry.durationMs}ms`
                        : ""}
                    </span>
                  </button>
                  {entry.error && (
                    <p className="mt-2 mb-0 whitespace-pre-wrap font-sans text-[12px] text-combat">
                      {entry.error}
                    </p>
                  )}
                  {expanded && entry.result !== undefined && (
                    <pre className="mt-2 mb-0 max-h-48 overflow-auto whitespace-pre-wrap break-words bg-background p-2 font-mono text-[11px] text-foreground-dim">
                      {formatJson(entry.result)}
                    </pre>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
