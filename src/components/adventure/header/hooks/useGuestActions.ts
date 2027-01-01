"use client"

import { useCallback, useEffect, useState } from "react"
import {
  dropTurnLog,
  getGuestCampaignId,
  getGuestSession,
  setGuestSession,
} from "@/components/shared/guest-session"
import {
  fetchGuestSession,
  restartGuestSession,
} from "@/components/guest-gate/api/guestApi"

export const useGuestActions = () => {
  const [isGuest, setIsGuest] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [restarting, setRestarting] = useState(false)
  const [restartError, setRestartError] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)

  useEffect(() => {
    setIsGuest(Boolean(getGuestSession()?.token))
  }, [])

  useEffect(() => {
    if (!copied && !copyFailed) return
    const timer = window.setTimeout(() => {
      setCopied(false)
      setCopyFailed(false)
    }, 4000)
    return () => window.clearTimeout(timer)
  }, [copied, copyFailed])

  const restart = useCallback(async () => {
    const session = getGuestSession()
    if (!session || restarting) return
    const oldCampaignId = getGuestCampaignId()
    setRestarting(true)
    setRestartError(false)
    try {
      const result = await restartGuestSession(oldCampaignId)
      if (result.ok && result.session.campaignId && result.session.playerId) {
        dropTurnLog(oldCampaignId)
        setGuestSession({ token: session.token, ...result.session })
        setConfirmOpen(false)
        return
      }
      if (!result.ok && result.status === 409 && result.campaignId && result.playerId) {
        // Игру уже перезапустили в другой вкладке: синхронизируемся на её кампанию.
        dropTurnLog(oldCampaignId)
        setGuestSession({
          token: session.token,
          campaignId: result.campaignId,
          playerId: result.playerId,
          expiresAt: session.expiresAt,
        })
        setConfirmOpen(false)
        return
      }
      if (!result.ok && result.status === 409) {
        const fresh = await fetchGuestSession(session.token)
        if (fresh.ok) {
          dropTurnLog(oldCampaignId)
          setGuestSession({ token: session.token, ...fresh.session })
          setConfirmOpen(false)
          return
        }
      }
      if (!result.ok && result.status === 401) {
        setConfirmOpen(false)
        return
      }
      setRestartError(true)
    } finally {
      setRestarting(false)
    }
  }, [restarting])

  const copyLink = useCallback(async () => {
    const token = getGuestSession()?.token
    if (!token) return
    const link = `${window.location.origin}${window.location.pathname}#session=${encodeURIComponent(token)}`
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      setCopyFailed(true)
    }
  }, [])

  return {
    isGuest,
    confirmOpen,
    setConfirmOpen,
    restarting,
    restartError,
    restart,
    copyLink,
    copied,
    copyFailed,
  }
}
