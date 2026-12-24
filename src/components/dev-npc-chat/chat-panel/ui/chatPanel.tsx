"use client"

import { useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import { IconSend } from "@/components/shared/icon"
import type { ILogItem, IRequestedCheck } from "../../types"
import { CheckCard } from "./checkCard"

interface IChatPanelProps {
  log: ILogItem[]
  pendingCheck: IRequestedCheck | null
  prompts: string[]
  input: string
  setInput: (value: string) => void
  sending: boolean
  canSend: boolean
  onSend: (text?: string) => void
  onResolveCheck: (kind: "roll" | "pass" | "fail") => void
}

export const ChatPanel = ({
  log,
  pendingCheck,
  prompts,
  input,
  setInput,
  sending,
  canSend,
  onSend,
  onResolveCheck,
}: IChatPanelProps) => {
  const t = useTranslations("devNpcChat")
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [log, sending])

  return (
    <section className="flex min-h-0 min-w-0 flex-1 flex-col border border-border bg-panel">
      <div className="scrollable flex-1 px-4 py-4">
        {log.length === 0 && (
          <p className="m-0 text-sm text-muted">{t("emptyChat")}</p>
        )}
        {log.map((item) => {
          if (item.kind === "player")
            return (
              <div key={item.id} className="mb-4 flex justify-end">
                <div className="max-w-[85%] border border-border-light bg-panel-alt px-3 py-2">
                  <div className="mb-1 font-sans text-[12px] uppercase tracking-wide text-muted">
                    {t("player")}
                  </div>
                  <p className="m-0 whitespace-pre-wrap font-sans text-[15px] leading-relaxed text-player">
                    {item.text}
                  </p>
                </div>
              </div>
            )

          if (item.kind === "npc")
            return (
              <div
                key={item.id}
                className="mb-4 border-l-2 border-accent pl-3.5"
              >
                <div className="mb-1 font-sans text-[13px] tracking-wide text-foreground">
                  {t("npc")}
                </div>
                {item.do && (
                  <p className="m-0 font-sans text-[15px] italic leading-[1.5] text-narration">
                    {item.do}
                  </p>
                )}
                {item.say && (
                  <p
                    className={`m-0 font-sans text-[15px] italic leading-[1.5] text-npc ${
                      item.do ? "mt-1.5" : ""
                    }`}
                  >
                    &ldquo;{item.say}&rdquo;
                  </p>
                )}
                {item.openShop && (
                  <div className="mt-2 inline-block border border-accent bg-[#2a1014] px-2.5 py-1 font-sans text-[12px] font-semibold uppercase tracking-wide text-accent">
                    {t("openShop", { key: item.openShop.specialtyKey })}
                  </div>
                )}
              </div>
            )

          if (item.kind === "check")
            return (
              <CheckCard
                key={item.id}
                check={item.check}
                outcome={item.outcome}
                busy={sending}
                onRoll={() => onResolveCheck("roll")}
                onPass={() => onResolveCheck("pass")}
                onFail={() => onResolveCheck("fail")}
              />
            )

          return (
            <p key={item.id} className="mb-3 font-sans text-[13px] text-muted">
              {item.text}
            </p>
          )
        })}
        {sending && (
          <p className="m-0 font-sans text-[13px] text-muted">{t("thinking")}</p>
        )}
        <div ref={bottomRef} />
      </div>

      {prompts.length > 0 && !pendingCheck && (
        <div className="flex flex-wrap gap-2 border-t border-border px-4 py-3">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending || !canSend}
              onClick={() => void onSend(prompt)}
              className="cursor-pointer border border-border-light bg-background px-2.5 py-1 font-sans text-[12px] text-foreground-dim hover:border-accent hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-stretch gap-3 border-t border-border px-4 py-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              void onSend()
            }
          }}
          placeholder={t("placeholder")}
          rows={3}
          disabled={sending || Boolean(pendingCheck)}
          className="flex-1 resize-none border border-border-light bg-background px-3.5 py-3 font-sans text-base leading-normal text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent disabled:opacity-60"
        />
        <button
          type="button"
          onClick={() => void onSend()}
          disabled={sending || !canSend || !input.trim() || Boolean(pendingCheck)}
          className="flex shrink-0 cursor-pointer items-center gap-2 self-stretch border-none bg-accent px-5 font-sans text-sm font-semibold text-white hover:bg-accent-dim disabled:cursor-not-allowed disabled:opacity-60"
        >
          <IconSend />
          {sending ? t("sending") : t("send")}
        </button>
      </div>
      <p className="m-0 px-4 pb-3 font-sans text-[12px] text-muted">
        {t("inputHint")}
      </p>
    </section>
  )
}
