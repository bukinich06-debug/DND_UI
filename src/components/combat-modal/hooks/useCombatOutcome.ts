"use client"

import { useCallback, useEffect, useState } from "react"
import type { ICombatOutcome, IEndedCombat, IEncounter } from "../types"
import { isOutcomeShown, markOutcomeShown } from "../helpers/shownOutcome"

interface IUseCombatOutcomeParams {
  encounter: IEncounter | null
  pollOutcome: IEndedCombat | null
  setEncounter: (encounter: IEncounter | null) => void
}

interface IUseCombatOutcomeResult {
  outcome: ICombatOutcome | null
  applyOutcome: (
    encounterId: string | undefined,
    result: ICombatOutcome,
  ) => void
  closeOutcome: () => void
}

export const useCombatOutcome = ({
  encounter,
  pollOutcome,
  setEncounter,
}: IUseCombatOutcomeParams): IUseCombatOutcomeResult => {
  const [combatResult, setCombatResult] = useState<ICombatOutcome | null>(null)
  const [combatResultId, setCombatResultId] = useState<string | null>(null)

  const applyOutcome = (
    encounterId: string | undefined,
    result: ICombatOutcome,
  ) => {
    if (encounterId && isOutcomeShown(encounterId)) return
    setCombatResult(result)
    setCombatResultId(encounterId || null)
  }

  useEffect(() => {
    if (!pollOutcome) return
    if (isOutcomeShown(pollOutcome.encounterId)) return
    setCombatResult(pollOutcome.result)
    setCombatResultId(pollOutcome.encounterId)
  }, [pollOutcome])

  const pollResult =
    pollOutcome && !isOutcomeShown(pollOutcome.encounterId) ? pollOutcome : null
  const outcome = combatResult ?? pollResult?.result ?? null
  const outcomeId = combatResultId ?? pollResult?.encounterId ?? null

  const closeOutcome = useCallback(() => {
    if (outcomeId) markOutcomeShown(outcomeId)
    setCombatResult(null)
    setCombatResultId(null)
    if (!encounter?.active || encounter.id === outcomeId) setEncounter(null)
  }, [outcomeId, encounter, setEncounter])

  return { outcome, applyOutcome, closeOutcome }
}
