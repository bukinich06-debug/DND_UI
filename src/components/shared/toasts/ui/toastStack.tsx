"use client"

import type { IToastItem } from "@/components/shared/world-data"
import { IconX } from "@/components/shared/icon"

interface IToastStackProps {
  toasts: IToastItem[]
  onDismiss: (id: string) => void
}

const KIND_STYLE: Record<IToastItem["kind"], string> = {
  item: "border-gold/60 bg-panel text-foreground",
  quest_new: "border-gold bg-panel text-foreground",
  quest_done: "border-hp/70 bg-[#132016] text-foreground",
}

const KIND_DOT: Record<IToastItem["kind"], string> = {
  item: "bg-gold",
  quest_new: "bg-gold",
  quest_done: "bg-hp",
}

export const ToastStack = ({ toasts, onDismiss }: IToastStackProps) => {
  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed top-16 right-6 z-40 flex max-w-[340px] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast-in pointer-events-auto flex items-center gap-2.5 border px-3.5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.65)] ${KIND_STYLE[toast.kind]}`}
        >
          <span
            className={`size-2 shrink-0 rounded-full ${KIND_DOT[toast.kind]}`}
          />
          <span className="flex-1 font-sans text-[13px] leading-snug">
            {toast.text}
          </span>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            className="flex size-5 shrink-0 cursor-pointer items-center justify-center border-none bg-transparent text-muted hover:text-foreground"
            aria-label="Close"
          >
            <IconX />
          </button>
        </div>
      ))}
    </div>
  )
}
