"use client"

import { useTranslations } from "next-intl"
import type { ICombatLogEntry, ICombatant } from "../../types"
import { useRef, useEffect } from "react"
import { LogEntry } from "../log-entry"
import { ActionEconomyIcons } from "../../action-economy-icons"

interface ICombatChatProps {
  log: ICombatLogEntry[]
  isPlayerTurn: boolean
  message: string
  onMessageChange: (message: string) => void
  onSubmit: (message: string) => void
  loading: boolean
  playerCombatant: ICombatant | null
}

export const CombatChat = ({
  log,
  isPlayerTurn,
  message,
  onMessageChange,
  onSubmit,
  loading,
  playerCombatant,
}: ICombatChatProps) => {
  const t = useTranslations("combat")
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [log])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() || !isPlayerTurn || loading) return
    onSubmit(message)
  }

  return (
    <div className="flex flex-1 flex-col">
      <div
        ref={logRef}
        className="flex-1 overflow-y-auto border-b border-border bg-panel p-4"
      >
        {log.length === 0 && (
          <p className="m-0 font-sans text-sm text-muted">{t("logEmpty")}</p>
        )}
        {log.map((entry) => (
          <LogEntry key={entry.id} entry={entry} />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 p-4">
        {playerCombatant && (
          <div className="mb-2">
            <ActionEconomyIcons
              actionUsed={playerCombatant.actionUsed}
              bonusActionUsed={playerCombatant.bonusActionUsed}
              reactionUsed={playerCombatant.reactionUsed}
            />
          </div>
        )}
        <textarea
          value={message}
          onChange={(e) => onMessageChange(e.target.value)}
          disabled={!isPlayerTurn || loading}
          placeholder={isPlayerTurn ? t("chatPlaceholder") : t("chatDisabled")}
          className="w-full resize-none border border-border bg-panel-alt p-3 font-sans text-sm text-foreground outline-none disabled:cursor-not-allowed disabled:opacity-50"
          rows={3}
        />
        <div className="mt-2 flex justify-end">
          <button
            type="submit"
            disabled={!isPlayerTurn || !message.trim() || loading}
            className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? t("sending") : t("send")}
          </button>
        </div>
      </form>
    </div>
  )
}
