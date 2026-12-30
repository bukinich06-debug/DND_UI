import { useState } from "react"
import { useCombatDice } from "@/components/shared/dice-overlay"
import type { IResolvedCheck } from "../../composer/api/postTurn"

export const useCheckDice = () => {
  const dice = useCombatDice()
  const [check, setCheck] = useState<IResolvedCheck | null>(null)

  const start = (next: IResolvedCheck) => {
    dice.startWait()
    setCheck(next)
  }

  return { ...dice, check, start }
}
