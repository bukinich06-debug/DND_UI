import { useEffect, useRef, useState } from "react"
import type { ActionId } from "@/components/shared/types"
import type { IQuickTalkSignal } from "@/components/shared/world-data"
import { buildTurnText, canSendAction } from "../helpers/buildTurnText"
import {
  emptyForm,
  type IActionFormState,
  type IComposerExit,
  type IComposerItem,
  type IComposerNpc,
} from "../types"

interface IUseComposerParams {
  onSend: (text: string, speakerName?: string | null) => Promise<void>
  sending: boolean
  npcs: IComposerNpc[]
  npcsReady: boolean
  items: IComposerItem[]
  quickTalkSignal?: IQuickTalkSignal | null
  onSelectedNpcChange?: (npcId: string | null) => void
}

export const useComposer = ({
  onSend,
  sending,
  npcs,
  npcsReady,
  items,
  quickTalkSignal,
  onSelectedNpcChange,
}: IUseComposerParams) => {
  const [action, setAction] = useState<ActionId>("free")
  const [input, setInput] = useState("")
  const [form, setForm] = useState<IActionFormState>(emptyForm)
  const talkSayRef = useRef<HTMLTextAreaElement | null>(null)
  const lastTalkSeqRef = useRef(0)

  useEffect(() => {
    if (!quickTalkSignal || quickTalkSignal.seq === lastTalkSeqRef.current) return
    lastTalkSeqRef.current = quickTalkSignal.seq

    setAction("talk")
    setForm((prev) => {
      const carriedDraft = prev.say.trim() ? prev.say : input
      return {
        ...prev,
        npcId: quickTalkSignal.npcId,
        say: carriedDraft,
      }
    })
    if (input.trim()) setInput("")

    requestAnimationFrame(() => {
      talkSayRef.current?.focus()
    })
  }, [quickTalkSignal, input])

  useEffect(() => {
    if (!npcsReady) return
    if (action === "talk" && npcs.length === 0) {
      setAction("free")
      const draft = form.say.trim() ? form.say : form.do
      if (draft.trim()) setInput((prev) => prev || draft)
      setForm(emptyForm())
      return
    }
    if (form.npcId && !npcs.some((n) => n.id === form.npcId)) {
      setForm((prev) => ({ ...prev, npcId: "" }))
    }
  }, [npcs, npcsReady, action, form.npcId, form.say, form.do])

  useEffect(() => {
    onSelectedNpcChange?.(action === "talk" && form.npcId ? form.npcId : null)
  }, [action, form.npcId, onSelectedNpcChange])

  const selectAction = (id: ActionId) => {
    if (id === action) return
    setAction(id)
    setForm(emptyForm())
  }

  const patchForm = (patch: Partial<IActionFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  const canSend =
    action === "free" ? Boolean(input.trim()) : canSendAction(action, form)

  const send = async (exits: IComposerExit[]) => {
    if (!canSend || sending) return
    const text =
      action === "free"
        ? input.trim()
        : buildTurnText({ action, form, npcs, items, exits })
    if (!text) return
    const speakerName =
      action === "talk"
        ? (npcs.find((n) => n.id === form.npcId)?.name ?? null)
        : null
    try {
      await onSend(text, speakerName)
      setInput("")
      setForm((prev) =>
        action === "talk" && prev.npcId === form.npcId
          ? { ...emptyForm(), npcId: form.npcId }
          : emptyForm(),
      )
    } catch {
      /* keep input */
    }
  }

  return {
    action,
    selectAction,
    input,
    setInput,
    form,
    patchForm,
    canSend,
    send,
    setForm,
    talkSayRef,
  }
}
