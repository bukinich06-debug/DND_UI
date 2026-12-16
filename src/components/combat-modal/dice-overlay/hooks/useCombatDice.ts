import { useEffect, useRef, useState } from "react"
import { d20, planRoll, type IRoll } from "@/components/dice-demo"
import { ANIM_TIMEOUT_MS, HOLD_MS, MIN_SPIN_MS } from "../constants"

export const useCombatDice = () => {
  const [roll, setRoll] = useState<IRoll | null>(null)
  const [done, setDone] = useState(false)
  const [waiting, setWaiting] = useState(false)
  const restRef = useRef<number[]>([])
  const finishRef = useRef<(() => void) | null>(null)
  const holdRef = useRef(0)
  const watchRef = useRef(0)
  const delayRef = useRef(0)
  const waitAtRef = useRef(0)
  const genRef = useRef(0)

  const clearTimers = () => {
    window.clearTimeout(holdRef.current)
    window.clearTimeout(watchRef.current)
    window.clearTimeout(delayRef.current)
  }

  const hide = () => {
    setRoll(null)
    setDone(false)
    setWaiting(false)
    restRef.current = []
  }

  const release = () => {
    const donePlay = finishRef.current
    finishRef.current = null
    donePlay?.()
  }

  const cancel = () => {
    genRef.current += 1
    clearTimers()
    hide()
    release()
  }

  const armWatch = () => {
    window.clearTimeout(watchRef.current)
    const gen = genRef.current
    watchRef.current = window.setTimeout(() => {
      if (gen !== genRef.current) return
      cancel()
    }, ANIM_TIMEOUT_MS)
  }

  const startWait = () => {
    genRef.current += 1
    clearTimers()
    finishRef.current = null
    restRef.current = []
    waitAtRef.current = performance.now()
    setDone(false)
    setWaiting(true)
    setRoll(planRoll(d20, 1))
  }

  const showLand = (value: number, rest: number[]) => {
    restRef.current = rest
    setDone(false)
    setWaiting(false)
    setRoll(planRoll(d20, value))
    armWatch()
  }

  const land = (values: number[]) =>
    new Promise<void>((resolve) => {
      if (values.length === 0) {
        cancel()
        resolve()
        return
      }
      const gen = genRef.current
      finishRef.current = resolve
      const go = () => {
        if (gen !== genRef.current) {
          resolve()
          return
        }
        const value = values[0]
        if (value == null) {
          resolve()
          return
        }
        showLand(value, values.slice(1))
      }
      const waitMore = Math.max(
        0,
        MIN_SPIN_MS - (performance.now() - waitAtRef.current),
      )
      if (waitMore > 0) delayRef.current = window.setTimeout(go, waitMore)
      else go()
    })

  const finish = () => {
    setDone(true)
    window.clearTimeout(watchRef.current)
    window.clearTimeout(holdRef.current)
    const gen = genRef.current
    holdRef.current = window.setTimeout(() => {
      if (gen !== genRef.current) return
      const rest = restRef.current
      const next = rest[0]
      if (next != null) {
        showLand(next, rest.slice(1))
        return
      }
      hide()
      release()
    }, HOLD_MS)
  }

  useEffect(
    () => () => {
      genRef.current += 1
      clearTimers()
    },
    [],
  )

  return { roll, done, waiting, startWait, land, cancel, finish }
}
