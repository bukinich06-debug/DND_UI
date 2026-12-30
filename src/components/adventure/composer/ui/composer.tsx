"use client"

import { useTranslations } from "next-intl"
import { IconSend } from "@/components/shared/icon"
import type { IQuickTalkSignal } from "@/components/shared/world-data"
import { ActionChips } from "../../action-chips"
import { useComposer } from "../hooks/useComposer"
import { useComposerLists } from "../hooks/useComposerLists"
import { useDropStaleExit, useExits } from "../hooks/useExits"
import { ActionForm } from "./actionForm"

interface IComposerProps {
  onSend: (text: string, speakerName?: string | null) => Promise<void>
  sending: boolean
  error: string | null
  locationEpoch: number
  quickTalkSignal?: IQuickTalkSignal | null
  onSelectedNpcChange?: (npcId: string | null) => void
}

export const Composer = ({
  onSend,
  sending,
  error,
  locationEpoch,
  quickTalkSignal,
  onSelectedNpcChange,
}: IComposerProps) => {
  const t = useTranslations("center")
  const { npcs, items, error: listsError, npcsReady } = useComposerLists({ locationEpoch })
  const {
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
  } = useComposer({
    onSend,
    sending,
    npcs,
    npcsReady,
    items,
    quickTalkSignal,
    onSelectedNpcChange,
  })
  const {
    exits,
    loading: exitsLoading,
    error: exitsError,
  } = useExits(action === "move", locationEpoch)
  useDropStaleExit(form.exitId, exits, exitsLoading, setForm)

  return (
    <div className="shrink-0 border-t border-border bg-background/90 px-6 pt-3 pb-4">
      <ActionChips selected={action} onSelect={selectAction} />
      <div className="flex items-stretch gap-3">
        {action === "free" ? (
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                void send(exits)
              }
            }}
            placeholder={t("placeholder")}
            rows={2}
            disabled={sending}
            className="flex-1 resize-none border border-border-light bg-panel px-3.5 py-2.5 font-sans text-[15px] leading-normal text-foreground placeholder:text-muted outline-none transition-colors focus:border-gold disabled:opacity-60"
          />
        ) : (
          <ActionForm
            action={action}
            form={form}
            onChange={patchForm}
            npcs={npcs}
            items={items}
            exits={exits}
            exitsLoading={exitsLoading}
            sending={sending}
            onSubmit={() => void send(exits)}
            talkSayRef={talkSayRef}
          />
        )}
        <button
          type="button"
          onClick={() => void send(exits)}
          disabled={sending || !canSend}
          className="flex shrink-0 cursor-pointer items-center gap-2 self-stretch border border-accent bg-accent px-5 font-sans text-sm font-semibold text-white transition-colors hover:bg-accent-dim disabled:cursor-not-allowed disabled:opacity-50"
        >
          <IconSend />
          {t("execute")}
        </button>
      </div>
      {action === "free" && (
        <div className="mt-1.5 font-sans text-xs text-muted">
          {t("inputHint")}
        </div>
      )}
      {listsError && (
        <p className="mt-1.5 mb-0 font-sans text-xs text-combat">
          {listsError}
        </p>
      )}
      {exitsError && (
        <p className="mt-1.5 mb-0 font-sans text-xs text-combat">
          {exitsError}
        </p>
      )}
      {error && (
        <p className="mt-1.5 mb-0 font-sans text-xs text-combat">{error}</p>
      )}
    </div>
  )
}
