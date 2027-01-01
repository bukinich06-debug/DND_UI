"use client"

import { useState, type FormEvent } from "react"
import { useTranslations } from "next-intl"
import { LanguageSwitcher } from "@/components/shared/language-switcher"
import type { IGateError } from "../hooks/useGuestGate"

interface IGuestLoginProps {
  submitting: boolean
  error: IGateError | null
  onSubmit: (accessCode: string) => Promise<void>
}

export const GuestLogin = ({ submitting, error, onSubmit }: IGuestLoginProps) => {
  const t = useTranslations("guest")
  const [code, setCode] = useState("")

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const value = code.trim()
    if (!value || submitting) return
    void onSubmit(value)
  }

  let errorText = ""
  if (error) {
    errorText = error.message
    if (!errorText && error.kind === "invalidCode") errorText = t("invalidCode")
    if (!errorText && error.kind === "tooMany") errorText = t("tooMany")
    if (!errorText && error.kind === "unavailable") errorText = t("unavailable")
    if (!errorText) errorText = t("network")
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-background px-4">
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[380px] border border-border bg-panel px-7 py-7 shadow-[0_18px_50px_rgba(0,0,0,0.55)]"
      >
        <p className="m-0 font-sans text-[11px] uppercase tracking-[0.22em] text-gold">
          {t("eyebrow")}
        </p>
        <h1 className="mt-2 mb-0 font-serif text-[34px] font-bold leading-tight tracking-wide text-foreground">
          {t("title")}
        </h1>
        <p className="mt-2 mb-0 font-sans text-[13px] leading-snug text-muted">
          {t("subtitle")}
        </p>

        <label
          htmlFor="guest-access-code"
          className="mt-6 mb-1.5 block font-sans text-xs text-foreground-dim"
        >
          {t("codeLabel")}
        </label>
        <input
          id="guest-access-code"
          type="password"
          autoComplete="off"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          placeholder={t("codePlaceholder")}
          disabled={submitting}
          className="w-full border border-border bg-background px-3 py-2 font-sans text-sm text-foreground outline-none placeholder:text-muted focus:border-gold/70"
        />

        {errorText && (
          <p role="alert" className="mt-2 mb-0 font-sans text-[13px] text-combat">
            {errorText}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !code.trim()}
          className="mt-5 w-full cursor-pointer border border-gold/70 bg-gold/15 px-4 py-2 font-serif text-lg font-semibold tracking-wide text-foreground transition-colors hover:bg-gold/25 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? t("starting") : t("start")}
        </button>
      </form>
    </div>
  )
}
