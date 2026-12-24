"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import type { IHookTurn, INpcChatTestState, ITurnTools } from "../../types"
import { HooksTab } from "./hooksTab"
import { StateTab } from "./stateTab"
import { ToolsTab } from "./toolsTab"

type TabId = "state" | "tools" | "hooks"

interface IInspectorProps {
  state: INpcChatTestState | null
  stateLoading: boolean
  toolTurns: ITurnTools[]
  hookTurns: IHookTurn[]
}

export const Inspector = ({
  state,
  stateLoading,
  toolTurns,
  hookTurns,
}: IInspectorProps) => {
  const t = useTranslations("devNpcChat")
  const [tab, setTab] = useState<TabId>("state")

  const toolCount = toolTurns.reduce((sum, turn) => sum + turn.tools.length, 0)
  const latestHook = hookTurns[hookTurns.length - 1]
  const hookBadge = latestHook?.status || (hookTurns.length > 0 ? "…" : "0")

  const tabs: Array<{ id: TabId; label: string; badge?: string }> = [
    { id: "state", label: t("tabState") },
    { id: "tools", label: t("tabTools"), badge: String(toolCount) },
    { id: "hooks", label: t("tabHooks"), badge: String(hookBadge) },
  ]

  return (
    <aside className="flex min-h-0 w-full max-w-md shrink-0 flex-col border border-border bg-panel lg:w-[360px]">
      <div className="flex border-b border-border">
        {tabs.map((item) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-none px-2 py-2.5 font-sans text-[12px] uppercase tracking-wide ${
                active
                  ? "bg-panel-alt text-foreground"
                  : "bg-transparent text-muted hover:text-foreground"
              }`}
            >
              {item.label}
              {item.badge !== undefined && (
                <span
                  className={`min-w-5 px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-accent text-background"
                      : "bg-background text-muted"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <div className="scrollable flex-1 p-3">
        {tab === "state" && (
          <StateTab state={state} loading={stateLoading} />
        )}
        {tab === "tools" && <ToolsTab turns={toolTurns} />}
        {tab === "hooks" && <HooksTab turns={hookTurns} />}
      </div>
    </aside>
  )
}
