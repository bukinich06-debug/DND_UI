"use client"

import { useState, useCallback, useRef } from "react"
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
import { getWeaponsFromInventory } from "../helpers/getWeaponsFromInventory"
import type { IInventoryItem } from "@/components/shared/types"
import type { IPlayer } from "@/components/character-panel/types"

interface ICombatModalProps {
  items: IInventoryItem[]
  playerId: string
  player: IPlayer | null
  campaignId?: string
}

export const CombatModal = ({
  items,
  playerId,
  player,
  campaignId,
}: ICombatModalProps) => {
  const t = useTranslations("combat")
  const {
    encounter,
    loading,
    networkError,
    setEncounter,
    bumpVersion,
    pollOutcome,
  } = useEncounter({
    playerId,
    campaignId,
  })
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

  const handleAdvanceTurn = async () => {
    const currentVersion = ++versionRef.current
    bumpVersion()
    const result = await advance()
    if (currentVersion !== versionRef.current) return
    if (result) {
      if (result.encounterEnded && result.encounterResult) {
        applyOutcome(
          result.encounter?.id || encounter?.id,
          result.encounterResult,
        )
        return
      }
      if (result.encounter?.active) setEncounter(result.encounter)
    }
  }

  const handleEndTurn = async () => {
    const currentVersion = ++versionRef.current
    bumpVersion()
    const result = await endTurn()
    if (currentVersion !== versionRef.current) return
    if (result) {
      if (result.encounterEnded && result.encounterResult) {
        applyOutcome(
          result.encounter?.id || encounter?.id,
          result.encounterResult,
        )
        return
      }
      if (result.encounter?.active) setEncounter(result.encounter)
    }
  }

  const handlePlayerTurn = async (playerAction: string) => {
    if (!playerAction.trim()) return

    const currentVersion = ++versionRef.current
    bumpVersion()
    const result = await executeTurn(playerAction)
    if (currentVersion !== versionRef.current) return
    if (result) {
      if (result.actionRejected) {
        setRejectionReason(result.rejectionReason || t("rejection.title"))
        return
      }
      if (result.encounterEnded && result.encounterResult) {
        applyOutcome(
          result.encounter?.id || encounter?.id,
          result.encounterResult,
        )
        setMessage("")
        return
      }
      if (result.encounter?.active) setEncounter(result.encounter)
      setMessage("")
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
    playerTurnLoading || endTurnLoading || advanceLoading

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[4px]">
        <div className="flex h-[680px] w-full max-w-[1200px] items-center justify-center border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
          <p className="m-0 font-sans text-sm text-muted">{t("loading")}</p>
        </div>
      </div>
    )
  }

  if (outcome) {
    return <CombatOutcome outcome={outcome} onClose={closeOutcome} />
  }

  if (!encounter) {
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

  if (!encounter.active) return null

  const weapons = getWeaponsFromInventory(items)

  const potions = items.filter(
    (item) =>
      item.kind === "consumable" && item.name.toLowerCase().includes("heal"),
  )
  const potionCount = potions.reduce((sum, p) => sum + p.qty, 0)

  const playerCombatant =
    encounter.combatants.find((c) => c.playerId === playerId) || null
  const isPlayerUnconscious =
    playerCombatant &&
    playerCombatant.hp === 0 &&
    !playerCombatant.isStable &&
    !playerCombatant.dead
  const isPlayerStable = playerCombatant && playerCombatant.isStable
  const isPlayerDead = playerCombatant && playerCombatant.dead
  const canPlayerAct =
    encounter.isPlayerTurn &&
    !isPlayerUnconscious &&
    !isPlayerStable &&
    !isPlayerDead &&
    !isAnyActionInProgress

  let disabledReason = null
  if (encounter.isPlayerTurn) {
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
        <div className="flex h-[min(680px,calc(100dvh-3rem))] w-full max-w-[1200px] flex-col overflow-hidden border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.8)]">
          <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
            <div>
              <h2 className="m-0 font-sans text-[22px] font-bold uppercase text-foreground">
                {t("title")}
              </h2>
              <div className="mt-0.5 font-sans text-xs text-muted">
                {t("round", { number: encounter.round })}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="font-sans text-xs text-muted">
                {encounter.isPlayerTurn ? (
                  <span className="font-bold text-accent">{t("yourTurn")}</span>
                ) : (
                  t("enemyTurn")
                )}
              </div>
              {encounter.isPlayerTurn ? (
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
            <ParticipantList combatants={encounter.combatants} />
            <div className="flex min-h-0 flex-1 overflow-hidden">
              <CombatChat
                log={encounter.log}
                isPlayerTurn={canPlayerAct}
                message={message}
                onMessageChange={setMessage}
                onSubmit={handlePlayerTurn}
                loading={playerTurnLoading}
              />
              <AbilitiesPanel
                weapons={weapons}
                combatants={encounter.combatants}
                playerId={playerId}
                potionCount={potionCount}
                player={player}
                onAttack={handleAttack}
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
