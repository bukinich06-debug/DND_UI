"use client"

import { useTranslations } from "next-intl"
import { AppLayout } from "@/components/app-layout"
import { useGuestGate } from "../hooks/useGuestGate"
import { GuestLoading } from "./guestLoading"
import { GuestLogin } from "./guestLogin"

export const GuestGate = () => {
  const t = useTranslations("guest")
  const {
    status,
    session,
    submitting,
    error,
    notice,
    submit,
    dismissNotice,
  } = useGuestGate()

  let content = <GuestLoading />
  if (status === "local") content = <AppLayout key="local" />
  else if (status === "ready" && session?.campaignId)
    content = <AppLayout key={session.campaignId} />
  else if (status === "login")
    content = (
      <GuestLogin submitting={submitting} error={error} onSubmit={submit} />
    )

  return (
    <>
      {content}
      {notice && (
        <div className="toast-in fixed top-16 right-6 z-50 flex max-w-[340px] items-center gap-2.5 border border-combat/70 bg-panel px-3.5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
          <span className="size-2 shrink-0 rounded-full bg-combat" />
          <span className="flex-1 font-sans text-[13px] leading-snug text-foreground">
            {notice.message || t("rateLimited")}
          </span>
          <button
            type="button"
            onClick={dismissNotice}
            className="cursor-pointer border-none bg-transparent font-sans text-xs text-muted hover:text-foreground"
            aria-label={t("close")}
          >
            ×
          </button>
        </div>
      )}
    </>
  )
}
