import { useEffect, useRef, useState } from "react"
import { d20, planRoll, type IRoll } from "@/components/dice-demo"
import { HOLD_MS } from "../constants"

export const useCombatDice = () => {
  const [roll, setRoll] = useState<IRoll | null>(null)
  const [done, setDone] = useState(false)
  const restRef = useRef<number[]>([])
  const finishRef = useRef<(() => void) | null>(null)
  const holdRef = useRef(0)

  useEffect(
    () => () => {
      window.clearTimeout(holdRef.current)
    },
    [],
  )

  const play = (values: number[]) =>
    new Promise<void>((resolve) => {
      if (values.length === 0) {
        resolve()
        return
      }
      finishRef.current = resolve
      restRef.current = values.slice(1)
      setDone(false)
      setRoll(planRoll(d20, values[0]))
    })

  const finish = () => {
    setDone(true)
    window.clearTimeout(holdRef.current)
    holdRef.current = window.setTimeout(() => {
      const rest = restRef.current
      if (rest.length > 0) {
        restRef.current = rest.slice(1)
        setDone(false)
        setRoll(planRoll(d20, rest[0]))
        return
      }
      setRoll(null)
      setDone(false)
      const donePlay = finishRef.current
      finishRef.current = null
      donePlay?.()
    }, HOLD_MS)
  }

  return { roll, done, play, finish }
}
