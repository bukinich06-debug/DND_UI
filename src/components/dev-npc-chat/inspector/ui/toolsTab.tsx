"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { formatJson } from "../../helpers/formatJson"
import type { ITurnTools } from "../../types"

interface IToolsTabProps {
  turns: ITurnTools[]
}

export const ToolsTab = ({ turns }: IToolsTabProps) => {
  const t = useTranslations("devNpcChat")
  const [open, setOpen] = useState<Record<string, boolean>>({})

  if (turns.length === 0)
    return <p className="m-0 text-sm text-muted">{t("toolsEmpty")}</p>

  return (
    <div className="flex flex-col gap-3">
      {[...turns].reverse().map((turn) => (
        <section key={turn.turnId} className="border border-border bg-background">
          <div className="border-b border-border px-2.5 py-2 font-mono text-[11px] text-muted">
            {t("turnId")}: {turn.turnId.slice(0, 8)}…
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-2.5">
            {turn.tools.map((call, index) => {
              const key = `${turn.turnId}-${call.name}-${index}`
              const expanded = open[key] ?? false
              const failed = Boolean(call.error)
              return (
                <li
                  key={key}
                  className={`border px-2.5 py-2 ${
                    failed
                      ? "border-combat bg-[#2a1410]"
                      : "border-border-light bg-panel"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setOpen((prev) => ({ ...prev, [key]: !expanded }))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 border-none bg-transparent p-0 text-left"
                  >
                    <span className="font-sans text-[13px] font-semibold text-foreground">
                      #{index + 1} {call.name}
                    </span>
                    <span
                      className={`font-mono text-[11px] uppercase ${
                        failed ? "text-combat" : "text-system"
                      }`}
                    >
                      {failed ? "error" : "ok"}
                    </span>
                  </button>
                  {expanded && (
                    <div className="mt-2 flex flex-col gap-2">
                      <div>
                        <div className="mb-1 font-sans text-[11px] uppercase text-muted">
                          args
                        </div>
                        <pre className="m-0 max-h-40 overflow-auto whitespace-pre-wrap break-words bg-background p-2 font-mono text-[11px] text-foreground-dim">
                          {formatJson(call.args)}
                        </pre>
                      </div>
                      {call.error ? (
                        <p className="m-0 whitespace-pre-wrap font-sans text-[12px] text-combat">
                          {call.error}
                        </p>
                      ) : (
                        <div>
                          <div className="mb-1 font-sans text-[11px] uppercase text-muted">
                            result
                          </div>
                          <pre className="m-0 max-h-48 overflow-auto whitespace-pre-wrap break-words bg-background p-2 font-mono text-[11px] text-foreground-dim">
                            {formatJson(call.result)}
                          </pre>
                        </div>
                      )}
                    </div>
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
