"use client"

import { useState, useEffect, useLayoutEffect, useRef } from "react"
import type { IOpenShopSignal, ITurnReply } from "@/components/shared/types"
import type {
  ICampaignInfo,
  IQuickTalkSignal,
} from "@/components/shared/world-data"
import { WorldModal } from "@/components/world-modal"
import { AdventureHeader } from "../header"
import { useTurn } from "../hooks/useTurn"
import { AdventureLog } from "../log"
import { CheckDice } from "../check-dice"
import { Composer } from "../composer"

interface IAdventureProps {
  onLocationChanged: () => void
  onWorldChanged: () => void
  locationEpoch: number
  campaign: ICampaignInfo | null
  quickTalkSignal: IQuickTalkSignal | null
  onQuickTalk: (npcId: string, npcName: string) => void
  onSelectedNpcChange: (npcId: string | null) => void
  onCheckDiceActiveChange?: (active: boolean) => void
  onOpenJournal: () => void
  onShopOpen?: (signal: IOpenShopSignal) => void
  onSendReady?: (send: (text: string) => Promise<void>, locked: boolean) => void
  busy?: boolean
  onAddPurchaseNarrationReady?: (
    callback: (replies: ITurnReply[]) => Promise<void>,
    beginAwaiting: () => void,
    endAwaiting: () => void,
  ) => void
}

export const Adventure = ({
  onLocationChanged,
  onWorldChanged,
  locationEpoch,
  campaign,
  quickTalkSignal,
  onQuickTalk,
  onSelectedNpcChange,
  onCheckDiceActiveChange,
  onOpenJournal,
  onShopOpen,
  onSendReady,
  onAddPurchaseNarrationReady,
  busy = false,
}: IAdventureProps) => {
  const [worldOpen, setWorldOpen] = useState(false)
  const {
    entries,
    send,
    rollCheck,
    checkDice,
    sending,
    thinkingSpeaker,
    locked,
    error,
    requestLocationLook,
    addPurchaseNarration,
    beginAwaiting,
    endAwaiting,
  } = useTurn({ onLocationChanged, onWorldChanged, onShopOpen })

  const checkDiceActive = Boolean(checkDice.check && checkDice.roll)
  useLayoutEffect(() => {
    onCheckDiceActiveChange?.(checkDiceActive)
  }, [checkDiceActive, onCheckDiceActiveChange])

  const sendRef = useRef(send)
  sendRef.current = send

  useEffect(() => {
    onSendReady?.((text: string) => sendRef.current(text), locked)
  }, [onSendReady, locked])

  useEffect(() => {
    if (onAddPurchaseNarrationReady) {
      onAddPurchaseNarrationReady(
        addPurchaseNarration,
        beginAwaiting,
        endAwaiting,
      )
    }
  }, [
    onAddPurchaseNarrationReady,
    addPurchaseNarration,
    beginAwaiting,
    endAwaiting,
  ])

  const handleLocationMoved = async () => {
    setWorldOpen(false)
    onLocationChanged()
    onWorldChanged()
    await requestLocationLook()
  }

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-background">
      <AdventureHeader
        onWorld={() => setWorldOpen(true)}
        onJournal={onOpenJournal}
        locationEpoch={locationEpoch}
        campaign={campaign}
        busy={busy}
      />
      <AdventureLog
        entries={entries}
        sending={sending}
        thinkingSpeaker={thinkingSpeaker}
        onRoll={rollCheck}
        rolling={sending}
        locationEpoch={locationEpoch}
        onQuickPrompt={(text) => void send(text)}
        onQuickTalk={onQuickTalk}
      />
      <Composer
        onSend={send}
        sending={locked}
        error={error}
        locationEpoch={locationEpoch}
        quickTalkSignal={quickTalkSignal}
        onSelectedNpcChange={onSelectedNpcChange}
      />
      <CheckDice dice={checkDice} />
      {worldOpen && (
        <WorldModal
          onClose={() => setWorldOpen(false)}
          onMoved={() => void handleLocationMoved()}
        />
      )}
    </main>
  )
}
