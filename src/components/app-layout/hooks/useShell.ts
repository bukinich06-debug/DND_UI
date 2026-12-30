import { useCallback, useState } from "react"
import type { IOpenShopSignal } from "@/components/shared/types"
import type { IQuickTalkSignal } from "@/components/shared/world-data"

export const useShell = () => {
  const [rightOpen, setRightOpen] = useState(true)
  const [inventoryOpen, setInventoryOpen] = useState(false)
  const [characterSheetOpen, setCharacterSheetOpen] = useState(false)
  const [journalOpen, setJournalOpen] = useState(false)
  const [shopSignal, setShopSignal] = useState<IOpenShopSignal | null>(null)
  const [locationEpoch, setLocationEpoch] = useState(0)
  const [worldEpoch, setWorldEpoch] = useState(0)
  const [quickTalkSignal, setQuickTalkSignal] = useState<IQuickTalkSignal | null>(null)
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null)

  const bumpLocation = useCallback(() => setLocationEpoch((n) => n + 1), [])
  const bumpWorld = useCallback(() => setWorldEpoch((n) => n + 1), [])

  const triggerQuickTalk = useCallback((npcId: string, npcName: string) => {
    setQuickTalkSignal((prev) => ({
      npcId,
      npcName,
      seq: (prev?.seq ?? 0) + 1,
    }))
  }, [])

  return {
    rightOpen,
    setRightOpen,
    inventoryOpen,
    setInventoryOpen,
    characterSheetOpen,
    setCharacterSheetOpen,
    journalOpen,
    setJournalOpen,
    shopSignal,
    setShopSignal,
    locationEpoch,
    bumpLocation,
    worldEpoch,
    bumpWorld,
    quickTalkSignal,
    triggerQuickTalk,
    selectedNpcId,
    setSelectedNpcId,
  }
}
