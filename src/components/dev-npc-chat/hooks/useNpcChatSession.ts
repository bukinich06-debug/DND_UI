"use client"

import { useState } from "react"
import { postChat } from "../api/postChat"
import { resetScenario } from "../api/resetScenario"
import { buildAssistantContent } from "../helpers/buildAssistantContent"
import type {
  ICheckOutcome,
  ILogItem,
  INpcChatSession,
  IRequestedCheck,
  ITurnTools,
  SourceMode,
} from "../types"

interface IUseNpcChatSessionParams {
  mode: SourceMode
  presetId: string
  dbSession: INpcChatSession | null
  onReloadState: () => void
  onTurnId: (turnId: string | null) => void
  onClearHooks: () => void
}

interface IUseNpcChatSessionResult {
  session: INpcChatSession | null
  log: ILogItem[]
  pendingCheck: IRequestedCheck | null
  toolTurns: ITurnTools[]
  input: string
  setInput: (value: string) => void
  sending: boolean
  resetting: boolean
  error: string | null
  reset: () => Promise<void>
  clearChat: () => void
  applyDbSession: () => void
  send: (text?: string) => Promise<void>
  resolveCheck: (kind: "roll" | "pass" | "fail") => Promise<void>
}

let logSeq = 0
const nextId = (prefix: string) => {
  logSeq += 1
  return `${prefix}-${logSeq}`
}

export const useNpcChatSession = ({
  mode,
  presetId,
  dbSession,
  onReloadState,
  onTurnId,
  onClearHooks,
}: IUseNpcChatSessionParams): IUseNpcChatSessionResult => {
  const [session, setSession] = useState<INpcChatSession | null>(null)
  const [log, setLog] = useState<ILogItem[]>([])
  const [pendingCheck, setPendingCheck] = useState<IRequestedCheck | null>(null)
  const [toolTurns, setToolTurns] = useState<ITurnTools[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([])

  const clearChat = () => {
    setLog([])
    setMessages([])
    setPendingCheck(null)
    setToolTurns([])
    setInput("")
    setError(null)
    onTurnId(null)
    onClearHooks()
  }

  const reset = async () => {
    if (mode !== "presets" || !presetId.trim()) {
      setError("Выберите пресет.")
      return
    }
    setResetting(true)
    setError(null)
    try {
      const result = await resetScenario({ presetId })
      setSession(result.session)
      clearChat()
      onReloadState()
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Не удалось сбросить сценарий NPC-чата.",
      )
    } finally {
      setResetting(false)
    }
  }

  const applyDbSession = () => {
    if (!dbSession) {
      setError("Выберите кампанию, игрока и NPC.")
      return
    }
    setSession(dbSession)
    setError(null)
    clearChat()
    onReloadState()
  }

  const applyReply = (
    reply: Awaited<ReturnType<typeof postChat>>,
    nextMessages: Array<{ role: "user" | "assistant"; content: string }>,
  ) => {
    if (reply.toolCalls.length > 0)
      setToolTurns((prev) => [
        ...prev,
        { turnId: reply.turnId, tools: reply.toolCalls },
      ])

    if (reply.check) {
      setPendingCheck(reply.check)
      setLog((prev) => [
        ...prev,
        { id: nextId("check"), kind: "check", check: reply.check! },
      ])
      setMessages(nextMessages)
      onTurnId(reply.turnId)
      onReloadState()
      return
    }

    setPendingCheck(null)
    const withAssistant = [
      ...nextMessages,
      { role: "assistant" as const, content: buildAssistantContent(reply) },
    ]
    setMessages(withAssistant)
    setLog((prev) => [
      ...prev,
      {
        id: nextId("npc"),
        kind: "npc",
        say: reply.say,
        do: reply.do,
        openShop: reply.openShop ?? null,
      },
    ])
    onTurnId(reply.turnId)
    onReloadState()
  }

  const send = async (text?: string) => {
    const value = (text ?? input).trim()
    if (!value || sending || pendingCheck) return
    if (!session) {
      setError(
        mode === "presets"
          ? "Сначала сбросьте сценарий."
          : "Сначала примените выбор из БД.",
      )
      return
    }

    const nextMessages = [
      ...messages,
      { role: "user" as const, content: value },
    ]
    setLog((prev) => [
      ...prev,
      { id: nextId("player"), kind: "player", text: value },
    ])
    setMessages(nextMessages)
    setInput("")
    setSending(true)
    setError(null)

    try {
      const reply = await postChat({
        campaignId: session.campaignId,
        npcId: session.npcId,
        playerId: session.playerId,
        messages: nextMessages,
      })
      applyReply(reply, nextMessages)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ошибка отправки.")
    } finally {
      setSending(false)
    }
  }

  const resolveCheck = async (kind: "roll" | "pass" | "fail") => {
    if (!session || !pendingCheck || sending) return

    const modifier = 0
    let roll = 1
    let passed = false
    if (kind === "roll") {
      roll = Math.floor(Math.random() * 20) + 1
      passed = roll + modifier >= pendingCheck.dc
    } else if (kind === "pass") {
      roll = pendingCheck.dc
      passed = true
    } else {
      roll = Math.max(1, pendingCheck.dc - 1)
      passed = false
    }

    const outcome: ICheckOutcome = {
      skill: pendingCheck.skill,
      dc: pendingCheck.dc,
      roll,
      modifier,
      total: roll + modifier,
      passed,
      knowledgeId: pendingCheck.knowledgeId || undefined,
    }

    setLog((prev) => {
      const index = [...prev]
        .reverse()
        .findIndex((item) => item.kind === "check" && !item.outcome)
      if (index < 0) return prev
      const realIndex = prev.length - 1 - index
      return prev.map((item, i) =>
        i === realIndex && item.kind === "check" ? { ...item, outcome } : item,
      )
    })
    setPendingCheck(null)
    setSending(true)
    setError(null)

    try {
      const reply = await postChat({
        campaignId: session.campaignId,
        npcId: session.npcId,
        playerId: session.playerId,
        messages,
        checkOutcome: outcome,
      })
      applyReply(reply, messages)
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Не удалось отправить итог проверки.",
      )
    } finally {
      setSending(false)
    }
  }

  return {
    session,
    log,
    pendingCheck,
    toolTurns,
    input,
    setInput,
    sending,
    resetting,
    error,
    reset,
    clearChat,
    applyDbSession,
    send,
    resolveCheck,
  }
}
