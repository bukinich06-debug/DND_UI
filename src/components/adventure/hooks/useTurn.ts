import { useCallback, useEffect, useRef, useState } from "react"
import type {
  ICheckEntry,
  ILogEntry,
  ITurnReply,
  IOpenShopSignal,
  INpcReply,
} from "@/components/shared/types"
import { useRefreshPurse } from "@/components/shared/purse"
import { getPlayerPlace } from "@/components/shared/player-place"
import { requestLocationLook } from "@/components/shared/location-narration"
import { postDiceRoll } from "../composer/api/postDiceRoll"
import {
  postTurn,
  type IChatMessage,
  type IResolvedCheck,
  type ITurnResult,
  type ITurnResume,
} from "../composer/api/postTurn"
import { useCheckDice } from "../check-dice"
import {
  getGuestCampaignId,
  readTurnLog,
  writeTurnLog,
} from "@/components/shared/guest-session"
import { assistantChatText } from "../composer/helpers/assistantChatText"

const withId = (reply: ITurnReply): ILogEntry => ({
  ...reply,
  id: crypto.randomUUID(),
})

interface IPendingCheck {
  check: IResolvedCheck
  resume: ITurnResume
  messages: IChatMessage[]
  entryId: string
}

interface IParams {
  onLocationChanged: () => void
  onWorldChanged: () => void
  onShopOpen?: (signal: IOpenShopSignal) => void
}

const placeId = (data: Awaited<ReturnType<typeof getPlayerPlace>>) =>
  data.location?.id ?? null

// Мастер уже описал прибытие в этом же ходу, если успешно вызвал move_player.
const turnMovedPlayer = (replies: ITurnReply[]) =>
  replies.some(
    (reply) =>
      reply.agent === "master" &&
      (reply.toolCalls ?? []).some(
        (call) => call.name === "move_player" && call.ok,
      ),
  )

const toCheckEntry = (id: string, check: IResolvedCheck): ICheckEntry => ({
  id,
  agent: "check",
  skillLabel: check.skillLabel,
  dc: check.dc,
  bonus: check.bonus,
  die: check.die,
})

const withRoll = (entry: ICheckEntry, d20: number): ICheckEntry => {
  const total = d20 + entry.bonus
  return { ...entry, d20, total, passed: total >= entry.dc }
}

const appendAssistant = (
  chat: IChatMessage[],
  replies: ITurnReply[],
): IChatMessage[] => {
  const assistantText = assistantChatText(replies)
  if (!assistantText) return chat
  return [...chat, { role: "assistant", content: assistantText }]
}

export const useTurn = ({
  onLocationChanged,
  onWorldChanged,
  onShopOpen,
}: IParams) => {
  const refreshPurse = useRefreshPurse()
  const checkDice = useCheckDice()
  const locationIdRef = useRef<string | null>(null)
  const awaitingDepthRef = useRef(0)
  const [entries, setEntries] = useState<ILogEntry[]>([])
  const [messages, setMessages] = useState<IChatMessage[]>([])
  const [pending, setPending] = useState<IPendingCheck | null>(null)
  const [sending, setSending] = useState(false)
  const [thinkingSpeaker, setThinkingSpeaker] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [logCampaignId, setLogCampaignId] = useState<string | null>(null)

  // Восстановление журнала после перезагрузки страницы (только на клиенте).
  useEffect(() => {
    const campaignId = getGuestCampaignId()
    const saved = readTurnLog(campaignId) as
      | { entries?: unknown; messages?: unknown; pending?: unknown }
      | null
    if (saved && typeof saved === "object") {
      if (Array.isArray(saved.entries)) setEntries(saved.entries as ILogEntry[])
      if (Array.isArray(saved.messages))
        setMessages(saved.messages as IChatMessage[])
      if (saved.pending && typeof saved.pending === "object")
        setPending(saved.pending as IPendingCheck)
    }
    setLogCampaignId(campaignId)
  }, [])

  useEffect(() => {
    if (logCampaignId === null) return
    writeTurnLog(logCampaignId, { entries, messages, pending })
  }, [logCampaignId, entries, messages, pending])

  const beginAwaiting = useCallback(() => {
    awaitingDepthRef.current += 1
    setSending(true)
  }, [])

  const endAwaiting = useCallback(() => {
    awaitingDepthRef.current = Math.max(0, awaitingDepthRef.current - 1)
    if (awaitingDepthRef.current === 0) {
      setSending(false)
      setThinkingSpeaker(null)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    getPlayerPlace({ signal: controller.signal })
      .then((data) => {
        locationIdRef.current = placeId(data)
      })
      .catch(() => {
        /* seed optional */
      })
    return () => controller.abort()
  }, [])

  const requestAndAddLocationLook = useCallback(async () => {
    beginAwaiting()
    try {
      const reply = await requestLocationLook()
      setEntries((prev) => [...prev, withId(reply)])
    } catch {
      /* если описание локации не удалось — не валит UI */
    } finally {
      endAwaiting()
    }
  }, [beginAwaiting, endAwaiting])

  const syncPlace = async (replies: ITurnReply[]) => {
    try {
      const data = await getPlayerPlace()
      const nextId = placeId(data)
      if (nextId !== locationIdRef.current) {
        locationIdRef.current = nextId
        onLocationChanged()
        if (data.location?.name) {
          setEntries((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              agent: "divider",
              locationName: data.location!.name,
            },
          ])
        }
        if (!turnMovedPlayer(replies)) await requestAndAddLocationLook()
      }
    } catch {
      /* ход уже показан — ошибка места не валит UI */
    }
  }

  const applyReplies = (result: ITurnResult, resumeChat: IChatMessage[]) => {
    const extra: ILogEntry[] = result.replies.map(withId)
    if (result.status === "need_check") {
      const entryId = crypto.randomUUID()
      extra.push(toCheckEntry(entryId, result.check))
      setPending({
        check: result.check,
        resume: result.resume,
        messages: resumeChat,
        entryId,
      })
    } else {
      setPending(null)
    }
    setEntries((prev) => [...prev, ...extra])

    let shopSignal: IOpenShopSignal | undefined = result.ui?.openShop

    if (!shopSignal) {
      const npcWithShop = result.replies.find(
        (r): r is INpcReply => r.agent === "npc" && Boolean(r.openShop),
      )
      if (npcWithShop?.openShop) {
        shopSignal = {
          npcId: npcWithShop.npcId,
          npcName: npcWithShop.npcName,
          specialtyKey: npcWithShop.openShop.specialtyKey,
        }
      }
    }

    if (shopSignal && onShopOpen) {
      onShopOpen(shopSignal)
    }
  }

  const send = async (text: string, speakerName?: string | null) => {
    if (pending) return
    const player: ILogEntry = {
      id: crypto.randomUUID(),
      agent: "player",
      do: text,
      say: null,
    }
    const next: IChatMessage[] = [...messages, { role: "user", content: text }]
    setEntries((prev) => [...prev, player])
    setThinkingSpeaker(speakerName ?? null)
    beginAwaiting()
    setError(null)
    try {
      const result = await postTurn({ messages: next })
      setMessages(appendAssistant(next, result.replies))
      applyReplies(result, next)
      await refreshPurse()
      await syncPlace(result.replies)
      onWorldChanged()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Не удалось выполнить ход.")
      throw err
    } finally {
      endAwaiting()
    }
  }

  const rollCheck = async () => {
    if (!pending || sending) return
    setThinkingSpeaker(null)
    beginAwaiting()
    setError(null)
    const current = pending
    checkDice.start(current.check)
    try {
      const roll = await postDiceRoll(current.check.skill)
      const animation = checkDice.land([roll.value])
      const result = await postTurn({
        messages: current.messages,
        resume: current.resume,
        check: {
          skill: current.check.skill,
          dc: current.check.dc,
          knowledgeId: current.check.knowledgeId,
        },
        rollId: roll.id,
      })
      // Ждём окончания анимации 3D-кубика ДО обновления журнала, панелей и тостов.
      await animation
      setEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== current.entryId || entry.agent !== "check")
            return entry
          return withRoll(entry, roll.value)
        }),
      )
      setMessages((prev) => appendAssistant(prev, result.replies))
      applyReplies(result, current.messages)
      await refreshPurse()
      await syncPlace(result.replies)
      onWorldChanged()
    } catch (err: unknown) {
      checkDice.cancel()
      setError(
        err instanceof Error ? err.message : "Не удалось выполнить проверку.",
      )
    } finally {
      endAwaiting()
    }
  }

  const addPurchaseNarration = useCallback(
    async (replies: ITurnReply[]) => {
      if (replies.length === 0) return
      const extra: ILogEntry[] = replies.map(withId)
      setEntries((prev) => [...prev, ...extra])
      onWorldChanged()
    },
    [onWorldChanged],
  )

  return {
    entries,
    send,
    rollCheck,
    checkDice,
    sending,
    thinkingSpeaker,
    locked: sending || Boolean(pending),
    error,
    requestLocationLook: requestAndAddLocationLook,
    addPurchaseNarration,
    beginAwaiting,
    endAwaiting,
  }
}
