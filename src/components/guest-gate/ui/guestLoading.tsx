"use client"

import { useTranslations } from "next-intl"

export const GuestLoading = () => {
  const t = useTranslations("guest")
  return (
    <div className="flex h-full w-full items-center justify-center bg-background">
      <div className="flex items-center gap-2.5 border border-border bg-panel px-5 py-3">
        <span className="inline-block size-2 animate-pulse rounded-full bg-gold" />
        <span className="font-serif text-lg tracking-wide text-foreground-dim">
          {t("loading")}
        </span>
      </div>
    </div>
  )
}
