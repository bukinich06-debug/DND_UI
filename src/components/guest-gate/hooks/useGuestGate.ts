"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"
import {
  clearGuestSession,
  getGuestSession,
  isGuestAuthEnabled,
  setGuestSession,
  subscribeGuestSession,
  type IGuestSession,
} from "@/components/shared/guest-session"
import { subscribeApiAuth } from "@/components/shared/api"
import {
  fetchGuestSession,
  GuestApiError,
  startGuestSession,
  type GuestStartError,
} from "../api/guestApi"

export type GateStatus = "loading" | "login" | "ready" | "local"

export interface IGateError {
  kind: GuestStartError
  message: string
}

interface INotice {
  message: string | null
}

const getSnapshot = () => getGuestSession()
const getServerSnapshot = (): IGuestSession | null => null

const readHashToken = () => {
  const hash = window.location.hash
  if (!hash.startsWith("#session=")) return null
  let token = ""
  try {
    token = decodeURIComponent(hash.slice("#session=".length)).trim()
  } catch {
    token = ""
  }
  window.history.replaceState(
    null,
    "",
    window.location.pathname + window.location.search,
  )
  return token || null
}

export const useGuestGate = () => {
  const session = useSyncExternalStore(
    subscribeGuestSession,
    getSnapshot,
    getServerSnapshot,
  )
  const [status, setStatus] = useState<GateStatus>("loading")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<IGateError | null>(null)
  const [notice, setNotice] = useState<INotice | null>(null)
  const checkedToken = useRef<string | null>(null)
  const syncing = useRef(false)

  const verify = useCallback(async (token: string) => {
    checkedToken.current = token
    const result = await fetchGuestSession(token)
    if (getGuestSession()?.token !== token && checkedToken.current !== token)
      return
    if (result.ok) {
      setGuestSession({ token, ...result.session })
      setStatus("ready")
      return
    }
    if (result.status === 401) {
      clearGuestSession()
      setStatus("login")
      return
    }
    // Сеть или сервер недоступны: токен не стираем.
    const stored = getGuestSession()
    if (stored?.token === token && stored.campaignId && stored.playerId) {
      setStatus("ready")
      return
    }
    setError({ kind: "network", message: "" })
    setStatus("login")
  }, [])

  useEffect(() => {
    const hashToken = readHashToken()
    const stored = getGuestSession()
    if (!hashToken && !stored && !isGuestAuthEnabled()) {
      setStatus("local")
      return
    }
    const token = hashToken ?? stored?.token ?? null
    if (!token) {
      setStatus("login")
      return
    }
    void verify(token)
  }, [verify])

  // Синхронизация между вкладками и реакция на очистку сессии после 401.
  useEffect(() => {
    if (status === "loading") return
    if (!session) {
      if (status === "ready") setStatus("login")
      return
    }
    if (status === "local") {
      setStatus("loading")
      void verify(session.token)
      return
    }
    if (session.token !== checkedToken.current) {
      void verify(session.token)
      return
    }
    if (session.campaignId && status === "login") setStatus("ready")
  }, [session, status, verify])

  const resync = useCallback(async () => {
    if (syncing.current) return
    const token = getGuestSession()?.token
    if (!token) return
    syncing.current = true
    try {
      const result = await fetchGuestSession(token)
      if (result.ok) setGuestSession({ token, ...result.session })
      else if (result.status === 401) clearGuestSession()
    } finally {
      syncing.current = false
    }
  }, [])

  useEffect(
    () =>
      subscribeApiAuth((event) => {
        if (event.type === "unauthorized") {
          setStatus("login")
          return
        }
        if (event.type === "mismatch") {
          void resync()
          return
        }
        setNotice({ message: event.message })
      }),
    [resync],
  )

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(null), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const submit = useCallback(async (accessCode: string) => {
    setSubmitting(true)
    setError(null)
    try {
      const result = await startGuestSession(accessCode)
      checkedToken.current = result.token
      setGuestSession(result)
      setStatus("ready")
    } catch (err) {
      if (err instanceof GuestApiError)
        setError({ kind: err.kind, message: err.message })
      else setError({ kind: "network", message: "" })
    } finally {
      setSubmitting(false)
    }
  }, [])

  const dismissNotice = useCallback(() => setNotice(null), [])

  return {
    status,
    session,
    submitting,
    error,
    notice,
    submit,
    dismissNotice,
  }
}
