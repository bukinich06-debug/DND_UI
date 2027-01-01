"use client"

import { useCallback, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import type { IOpenShopSignal, ITurnReply } from "@/components/shared/types"
import { Adventure } from "@/components/adventure"
import { CharacterPanel } from "@/components/character-panel"
import { CharacterSheetModal } from "@/components/character-sheet-modal"
import { JournalModal } from "@/components/journal-modal"
import { InventoryModal } from "@/components/inventory-modal"
import { ShopModal } from "@/components/shop-modal"
import { SituationPanel } from "@/components/situation-panel"
import { CombatModal } from "@/components/combat-modal"
import { IconChevronLeft } from "@/components/shared/icon"
import { PurseProvider } from "@/components/shared/purse"
import { ToastStack } from "@/components/shared/toasts"
import {
  useWorldSync,
  type IActiveCombatState,
} from "@/components/shared/world-data"
import { useShell } from "../hooks/useShell"
import { getGuestPlayerId } from "@/components/shared/guest-session"

export const AppLayout = () => {
  const tSidebar = useTranslations("sidebar")
  const {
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
  } = useShell()

  const {
    player,
    items,
    campaign,
    quests,
    monsters,
    initialLoading,
    toasts,
    dismissToast,
  } = useWorldSync(worldEpoch)

  const [combatState, setCombatState] = useState<IActiveCombatState | null>(null)
  const [checkDiceActive, setCheckDiceActive] = useState(false)
  const [adventureLocked, setAdventureLocked] = useState(false)
  const sendTurnRef = useRef<((text: string) => Promise<void>) | null>(null)

  const [addPurchaseNarration, setAddPurchaseNarration] = useState<
    ((replies: ITurnReply[]) => Promise<void>) | null
  >(null)
  const [beginAwaiting, setBeginAwaiting] = useState<(() => void) | null>(null)
  const [endAwaiting, setEndAwaiting] = useState<(() => void) | null>(null)

  const handleSendReady = useCallback(
    (sendFn: (text: string) => Promise<void>, locked: boolean) => {
      sendTurnRef.current = sendFn
      setAdventureLocked(locked)
    },
    [],
  )

  const handleMoveToExit = useCallback(
    (exitName: string) => {
      if (adventureLocked || combatState?.active) return
      const text = tSidebar("goToExit", { name: exitName })
      void sendTurnRef.current?.(text)
    },
    [adventureLocked, combatState?.active, tSidebar],
  )

  const handleCloseInventory = useCallback(() => {
    setInventoryOpen(false)
    bumpWorld()
  }, [setInventoryOpen, bumpWorld])

  const handleCloseShop = useCallback(() => {
    setShopSignal(null)
    bumpWorld()
  }, [setShopSignal, bumpWorld])

  const playerId = getGuestPlayerId()

  return (
    <PurseProvider>
      <div className="relative flex h-full w-full overflow-hidden bg-background">
        <CharacterPanel
          player={player}
          items={items}
          loading={initialLoading}
          onInventory={() => setInventoryOpen(true)}
          onCharacterSheet={() => setCharacterSheetOpen(true)}
          onJournal={() => setJournalOpen(true)}
        />

        <Adventure
          onLocationChanged={bumpLocation}
          onWorldChanged={bumpWorld}
          locationEpoch={locationEpoch}
          campaign={campaign}
          quickTalkSignal={quickTalkSignal}
          onQuickTalk={triggerQuickTalk}
          onSelectedNpcChange={setSelectedNpcId}
          onCheckDiceActiveChange={setCheckDiceActive}
          onOpenJournal={() => setJournalOpen(true)}
          onShopOpen={(signal: IOpenShopSignal) => setShopSignal(signal)}
          busy={adventureLocked || Boolean(combatState?.active)}
          onSendReady={handleSendReady}
          onAddPurchaseNarrationReady={(callback, begin, end) => {
            setAddPurchaseNarration(() => callback)
            setBeginAwaiting(() => begin)
            setEndAwaiting(() => end)
          }}
        />

        {!rightOpen && (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            className="absolute top-3.5 right-0 z-10 flex size-7 cursor-pointer items-center justify-center border border-border bg-panel text-muted hover:border-border-light hover:text-foreground"
          >
            <IconChevronLeft />
          </button>
        )}

        <SituationPanel
          open={rightOpen}
          onToggle={() => setRightOpen((o) => !o)}
          locationEpoch={locationEpoch}
          worldEpoch={worldEpoch}
          campaign={campaign}
          quests={quests}
          monsters={monsters}
          combatState={combatState}
          loading={initialLoading}
          selectedNpcId={selectedNpcId}
          canAct={!adventureLocked}
          onSelectNpc={triggerQuickTalk}
          onMoveToExit={handleMoveToExit}
          onOpenJournal={() => setJournalOpen(true)}
        />

        <ToastStack toasts={toasts} onDismiss={dismissToast} />

        {characterSheetOpen && player && (
          <CharacterSheetModal
            player={player}
            onClose={() => setCharacterSheetOpen(false)}
          />
        )}

        {journalOpen && (
          <JournalModal
            quests={quests}
            onClose={() => setJournalOpen(false)}
          />
        )}

        {inventoryOpen && (
          <InventoryModal onClose={handleCloseInventory} />
        )}

        {shopSignal && (
          <ShopModal
            npcId={shopSignal.npcId}
            onClose={handleCloseShop}
            onPurchaseSuccess={addPurchaseNarration ?? undefined}
            onPurchaseAwaitingChange={(awaiting) => {
              if (awaiting) beginAwaiting?.()
              else endAwaiting?.()
            }}
          />
        )}

        <CombatModal
          checkDiceActive={checkDiceActive}
          playerId={playerId}
          player={player}
          onWorldChanged={bumpWorld}
          onCombatStateChange={setCombatState}
        />
      </div>
    </PurseProvider>
  )
}
