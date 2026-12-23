"use client"

import type { ReactNode } from "react"
import { PurseContextProvider, usePurseState } from "../hooks/usePurseState"

interface IPurseProviderProps {
  children: ReactNode
  playerId?: string
  campaignId?: string
}

export const PurseProvider = ({
  children,
  playerId,
  campaignId,
}: IPurseProviderProps) => {
  const value = usePurseState({ playerId, campaignId })
  return <PurseContextProvider value={value}>{children}</PurseContextProvider>
}
