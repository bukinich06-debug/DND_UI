"use client"

import { useState, useCallback, useEffect, useRef } from "react"
import { useTranslations } from "next-intl"
import { useEncounter } from "../hooks/useEncounter"
import { useAdvanceEncounter } from "../hooks/useAdvanceEncounter"
import { usePlayerCombatTurn } from "../hooks/usePlayerCombatTurn"
import { useEndPlayerTurn } from "../hooks/useEndPlayerTurn"
import { useCombatOutcome } from "../hooks/useCombatOutcome"
import { ParticipantList } from "../participant-list"
import { CombatChat } from "../combat-chat"
import { AbilitiesPanel } from "../abilities-panel"
import { CombatOutcome } from "../combat-outcome"
import { ActionRejectionModal } from "../action-rejection-modal"
import { DiceOverlay, useCombatDice } from "@/components/shared/dice-overlay"
import { getWeaponsFromInventory } from "../helpers/getWeaponsFromInventory"
import { isHealingPotion } from "../helpers/isHealingPotion"
import { useCombatItems } from "@/components/app-layout/hooks/useCombatItems"
import type { IInventoryItem } from "@/components/shared/types"
import { playerNaturals } from "../helpers/playerNaturals"
import type { IPlayer } from "@/components/character-panel/types"
import type { ICombatOutcome, ICombatToolCall, IEncounter } from "../types"
import type { IActiveCombatState } from "@/components/shared/world-data"

interface ICombatModalProps {
  // Не используется: предметы боя загружает сам CombatModal и обновляет при старте боя.
  items?: IInventoryItem[]
  playerId: string
  player: IPlayer | null
  campaignId?: string
  checkDiceActive?: boolean
  onWorldChanged?: () => void
  onCombatStateChange?: (state: IActiveCombatState | null) => void
}

export const CombatModal = ({
  playerId,
  player,
  campaignId,
  checkDiceActive = false,
  onWorldChanged,
  onCombatStateChange,
}: ICombatModalProps) => {
  const t = useTranslations("combat")
  const {
    encounter: latestEncounter,
    loading,
    networkError,
    setEncounter,
    pauseUpdates,
    resumeUpdates,
    pollOutcome: latestPollOutcome,
  } = useEncounter({
    playerId,
    campaignId,
  })

  // Пока открыт кубик проверки навыка, показываем состояние боя до броска.
  const [checkDiceHold, setCheckDiceHold] = useState<{
    encounter: IEncounter | null
    pollOutcome: typeof latestPollOutcome
  } | null>(null)

  if (checkDiceActive && checkDiceHold === null) {
    setCheckDiceHold({
      encounter: latestEncounter,
      pollOutcome: latestPollOutcome,
    })
  } else if (!checkDiceActive && checkDiceHold !== null) {
    setCheckDiceHold(null)
  }

  const checkHold = checkDiceActive
    ? (checkDiceHold ?? {
        encounter: latestEncounter,
        pollOutcome: latestPollOutcome,
      })
    : null
  const encounter = checkHold ? checkHold.encounter : latestEncounter
  const pollOutcome = checkHold ? checkHold.pollOutcome : latestPollOutcome
  const activeEncounterId = encounter?.active ? encounter.id : null
  const [itemsTick, setItemsTick] = useState(0)
  const { items } = useCombatItems({
    playerId,
    refreshKey: activeEncounterId ? `${activeEncounterId}:${itemsTick}` : null,
  })

  // Новый бой, начавшийся во время игры, не открываем поверх журнала сразу:
  // показываем баннер, пока игрок не нажмёт «Перейти в бой».
  // Бой, который уже шёл при загрузке страницы, открывается сразу, как раньше.
  const initialPollDoneRef = useRef(false)
  const knownEncounterIdRef = useRef<string | null>(null)
  const [openedEncounterId, setOpenedEncounterId] = useState<string | null>(null)

  useEffect(() => {
    if (loading) return
    if (!initialPollDoneRef.current) {
      initialPollDoneRef.current = true
      knownEncounterIdRef.current = activeEncounterId
      if (activeEncounterId) setOpenedEncounterId(activeEncounterId)
      return
    }
    if (activeEncounterId === knownEncounterIdRef.current) return
    knownEncounterIdRef.current = activeEncounterId
    if (!activeEncounterId) setOpenedEncounterId(null)
  }, [loading, activeEncounterId])

  const openActiveCombat = useCallback(() => {
    if (activeEncounterId) setOpenedEncounterId(activeEncounterId)
  }, [activeEncounterId])

  useEffect(() => {
    if (!onCombatStateChange) return
    if (encounter?.active) {
      onCombatStateChange({
        active: true,
        round: encounter.round,
        openCombat: openActiveCombat,
      })
    } else {
      onCombatStateChange(null)
    }
  }, [encounter?.active, encounter?.round, openActiveCombat, onCombatStateChange])

  const combatPending =
    Boolean(activeEncounterId) && openedEncounterId !== activeEncounterId
  const {
    advance,
    loading: advanceLoading,
    error: advanceError,
  } = useAdvanceEncounter({ playerId, campaignId })
  const {
    endTurn,
    loading: endTurnLoading,
    error: endTurnError,
  } = useEndPlayerTurn({
    playerId,
    campaignId,
  })

  const [message, setMessage] = useState("")
  const [rejectionReason, setRejectionReason] = useState<string | null>(null)
  const [holdUi, setHoldUi] = useState(false)
  const [held, setHeld] = useState<IEncounter | null>(null)
  const { roll, done, waiting, startWait, land, cancel, finish } =
    useCombatDice()

  const versionRef = useRef(0)

  const { outcome, applyOutcome, closeOutcome } = useCombatOutcome({
    encounter,
    pollOutcome,
    setEncounter,
  })

  const {
    executeTurn,
    loading: playerTurnLoading,
    error: playerTurnError,
  } = usePlayerCombatTurn({
    encounterId: encounter?.id || "",
    playerId,
    campaignId,
  })

  const revealResult = (
    result: {
      encounter: IEncounter | null
      encounterEnded?: boolean
      encounterResult?: ICombatOutcome | null
    },
    clearMessage: boolean,
  ) => {
    if (result.encounterEnded && result.encounterResult) {
      applyOutcome(
        result.encounter?.id || encounter?.id,
        result.encounterResult,
      )
      if (clearMessage) setMessage("")
      return
    }
    if (result.encounter?.active) setEncounter(result.encounter)
    if (clearMessage) setMessage("")
  }

  const applyResult = async (
    result: {
      encounter: IEncounter | null
      encounterEnded?: boolean
      encounterResult?: ICombatOutcome | null
      actionRejected?: boolean
      rejectionReason?: string | null
      toolCalls?: ICombatToolCall[]
    },
    snapshot: IEncounter | null,
    clearMessage: boolean,
    expectDice: boolean,
  ) => {
    if (result.actionRejected) {
      cancel()
      setRejectionReason(result.rejectionReason || t("rejection.title"))
      return
    }

    const actors = new Set(
      snapshot?.combatants
        .filter((combatant) => combatant.playerId === playerId)
        .map((combatant) => combatant.name) ?? [],
    )
    const values = expectDice
      ? playerNaturals(snapshot?.log ?? [], result.encounter?.log ?? [], {
          toolCalls: result.toolCalls,
          actors,
          playerId,
        })
      : []
    if (values.length > 0) await land(values)
    else cancel()
    revealResult(result, clearMessage)
  }

  const beginHold = (snapshot: IEncounter | null) => {
    const currentVersion = ++versionRef.current
    setHeld(snapshot)
    pauseUpdates()
    setHoldUi(true)
    return currentVersion
  }

  const endHold = (currentVersion: number) => {
    if (currentVersion !== versionRef.current) return
    setHeld(null)
    resumeUpdates()
    setHoldUi(false)
  }

  const handleAdvanceTurn = async () => {
    const snapshot = encounter
    const currentVersion = beginHold(snapshot)
    const combatant = snapshot?.combatants.find(
      (item) => item.playerId === playerId,
    )
    const deathSave = Boolean(
      snapshot?.isPlayerTurn &&
        combatant &&
        combatant.hp === 0 &&
        !combatant.isStable &&
        !combatant.dead,
    )
    if (deathSave) startWait()
    try {
      const result = await advance()
      if (currentVersion !== versionRef.current) {
        cancel()
        return
      }
      if (result) await applyResult(result, snapshot, false, deathSave)
      else cancel()
    } catch {
      cancel()
    } finally {
      endHold(currentVersion)
    }
  }

  const handleEndTurn = async () => {
    const snapshot = encounter
    const currentVersion = beginHold(snapshot)
    try {
      const result = await endTurn()
      if (currentVersion !== versionRef.current) return
      if (result) await applyResult(result, snapshot, false, false)
    } finally {
      endHold(currentVersion)
    }
  }

  const handlePlayerTurn = async (playerAction: string) => {
    if (!playerAction.trim()) return

    const snapshot = encounter
    const currentVersion = beginHold(snapshot)
    startWait()
    try {
      const result = await executeTurn(playerAction)
      if (currentVersion !== versionRef.current) {
        cancel()
        return
      }
      if (result) await applyResult(result, snapshot, true, true)
      else cancel()
    } catch {
      cancel()
      setItemsTick((n) => n + 1)
      onWorldChanged?.()
    } finally {
      endHold(currentVersion)
    }
  }

  const handleAttack = (targetName: string, weaponName: string) => {
    const attackMessage = t("attackMessage", { targetName, weaponName })
    setMessage(attackMessage)
    handlePlayerTurn(attackMessage)
  }

  const handleCloseRejection = useCallback(() => {
    setRejectionReason(null)
  }, [])

  const isAnyActionInProgress =
    playerTurnLoading || endTurnLoading || advanceLoading || holdUi

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[4px]">
        <div className="flex h-[680px] w-full max-w-[1200px] items-center justify-center border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
          <p className="m-0 font-sans text-sm text-muted">{t("loading")}</p>
        </div>
      </div>
    )
  }

  if (outcome && !holdUi) {
    return (
      <CombatOutcome
        outcome={outcome}
        onClose={() => {
          closeOutcome()
          onWorldChanged?.()
        }}
      />
    )
  }

  const view = held ?? encounter

  if (!view) {
    if (networkError) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[4px]">
          <div className="flex h-[680px] w-full max-w-[1200px] items-center justify-center border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
            <p className="m-0 font-sans text-sm text-red-400">
              {t("networkError")}
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  if (!view.active) return null

  if (combatPending) {
    return (
      <div className="fixed bottom-24 left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 border border-accent bg-panel px-5 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
        <span className="font-sans text-sm font-semibold text-foreground">
          {t("combatStarted")}
        </span>
        <button
          type="button"
          onClick={() => setOpenedEncounterId(activeEncounterId)}
          className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background"
        >
          {t("openCombat")}
        </button>
      </div>
    )
  }

  const weapons = getWeaponsFromInventory(items)

  const potions = items.filter(isHealingPotion)
  const potionCount = potions.reduce((sum, p) => sum + p.qty, 0)
  const primaryPotionName = potions[0]?.name ?? t("healingPotion")

  const handleDrinkPotion = () => {
    const drinkMessage = t("drinkPotionMessage", { potionName: primaryPotionName })
    setMessage(drinkMessage)
    void handlePlayerTurn(drinkMessage)
  }

  const playerCombatant =
    view.combatants.find((c) => c.playerId === playerId) || null
  const isPlayerUnconscious =
    playerCombatant &&
    playerCombatant.hp === 0 &&
    !playerCombatant.isStable &&
    !playerCombatant.dead
  const isPlayerStable = playerCombatant && playerCombatant.isStable
  const isPlayerDead = playerCombatant && playerCombatant.dead
  const canPlayerAct =
    view.isPlayerTurn &&
    !isPlayerUnconscious &&
    !isPlayerStable &&
    !isPlayerDead &&
    !isAnyActionInProgress

  let disabledReason = null
  if (view.isPlayerTurn) {
    if (isPlayerDead) {
      disabledReason = t("cannotActDead")
    } else if (isPlayerStable) {
      disabledReason = t("cannotActStable")
    } else if (isPlayerUnconscious) {
      disabledReason = t("cannotActUnconscious")
    }
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6 backdrop-blur-[4px]">
        <div className="relative flex h-[min(680px,calc(100dvh-3rem))] w-full max-w-[1200px] flex-col overflow-hidden border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
          <DiceOverlay
            roll={roll}
            done={done}
            waiting={waiting}
            onDone={finish}
          />
          <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="m-0 font-sans text-[22px] font-bold uppercase text-foreground">
                {t("title")}
              </h2>
              <div className="mt-0.5 font-sans text-xs text-muted">
                {t("round", { number: view.round })}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="font-sans text-xs text-muted">
                {view.isPlayerTurn ? (
                  <span className="font-bold text-accent">{t("yourTurn")}</span>
                ) : (
                  t("enemyTurn")
                )}
              </div>
              {view.isPlayerTurn ? (
                isPlayerUnconscious || isPlayerStable ? (
                  <button
                    onClick={handleAdvanceTurn}
                    disabled={advanceLoading || isAnyActionInProgress}
                    className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {advanceLoading
                      ? t("advancing")
                      : isPlayerUnconscious
                        ? t("rollDeathSave")
                        : t("skipTurn")}
                  </button>
                ) : (
                  <button
                    onClick={handleEndTurn}
                    disabled={
                      endTurnLoading || !canPlayerAct || isAnyActionInProgress
                    }
                    className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {endTurnLoading ? t("endingTurn") : t("endTurn")}
                  </button>
                )
              ) : (
                <button
                  onClick={handleAdvanceTurn}
                  disabled={advanceLoading || isAnyActionInProgress}
                  className="cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {advanceLoading ? t("advancing") : t("nextTurn")}
                </button>
              )}
            </div>
          </div>

          {(advanceError || endTurnError || playerTurnError) && (
            <div className="border-b border-border bg-red-900/20 px-5 py-2">
              <p className="m-0 font-sans text-sm text-red-400">
                {advanceError || endTurnError || playerTurnError}
              </p>
            </div>
          )}

          {disabledReason && (
            <div className="border-b border-border bg-yellow-900/20 px-5 py-2">
              <p className="m-0 font-sans text-sm text-yellow-400">
                {disabledReason}
              </p>
            </div>
          )}

          <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
            <ParticipantList combatants={view.combatants} />
            <div className="flex min-h-0 flex-1 overflow-hidden">
              <CombatChat
                log={view.log}
                isPlayerTurn={canPlayerAct}
                message={message}
                onMessageChange={setMessage}
                onSubmit={handlePlayerTurn}
                loading={playerTurnLoading || holdUi}
                playerCombatant={playerCombatant}
              />
              <AbilitiesPanel
                weapons={weapons}
                combatants={view.combatants}
                playerId={playerId}
                potionCount={potionCount}
                potionName={primaryPotionName}
                player={player}
                onAttack={handleAttack}
                onDrinkPotion={handleDrinkPotion}
                isPlayerTurn={canPlayerAct}
                isAnyActionInProgress={isAnyActionInProgress}
              />
            </div>
          </div>
        </div>
      </div>

      {rejectionReason && (
        <ActionRejectionModal
          reason={rejectionReason}
          onClose={handleCloseRejection}
        />
      )}
    </>
  )
}
