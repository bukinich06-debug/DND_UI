import { useFrame } from "@react-three/fiber"
import { useRef } from "react"
import { Quaternion, Vector3, type Group } from "three"
import { RISE_TIME, ROLL_TIME, START_SCALE, START_Y } from "../constants"
import type { IRoll } from "../types"

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3
const easeOutQuart = (t: number) => 1 - (1 - t) ** 4
const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2

const turn = new Quaternion()
const waitAxisA = new Vector3(0.37, 0.86, 0.35).normalize()
const waitAxisB = new Vector3(-0.62, 0.22, 0.75).normalize()

// Rises out of the button and grows to full size.
const rise = (die: Group, time: number) => {
  const t = Math.min(time / RISE_TIME, 1)

  die.position.y = START_Y * (1 - easeOutCubic(t))
  die.scale.setScalar(START_SCALE + (1 - START_SCALE) * easeOutBack(t))
}

const rest = (die: Group) => {
  die.position.y = 0
  die.scale.setScalar(1)
}

// Spins around random axes; every spin fades to zero, so the die stops exactly on `target`.
const spin = (die: Group, roll: IRoll, time: number) => {
  const left = 1 - easeOutQuart(Math.min(time / ROLL_TIME, 1))

  die.quaternion.copy(roll.target)
  for (const { axis, angle } of roll.spins)
    die.quaternion.multiply(turn.setFromAxisAngle(axis, angle * left))
}

// Steady tumble while the combat UI waits for the server result.
const waitSpin = (die: Group, time: number) => {
  die.quaternion.setFromAxisAngle(waitAxisA, time * 8.4)
  die.quaternion.multiply(turn.setFromAxisAngle(waitAxisB, time * 5.1))
}

// After the roll the die keeps gently hovering.
const hover = (die: Group, time: number) => {
  die.position.y = Math.sin((time - ROLL_TIME) * 2) * 0.06
}

export const usePlayback = (
  roll: IRoll,
  onDone: () => void,
  waiting = false,
) => {
  const body = useRef<Group>(null)
  const run = useRef({
    roll,
    waiting,
    startedAt: performance.now(),
    waitAt: performance.now(),
    finished: false,
    risen: false,
  })

  useFrame(() => {
    const die = body.current
    if (!die) return

    if (run.current.roll !== roll || run.current.waiting !== waiting) {
      const fromWait = run.current.waiting && !waiting
      run.current.roll = roll
      run.current.waiting = waiting
      run.current.startedAt = performance.now()
      run.current.finished = false
      if (waiting) run.current.waitAt = performance.now()
      run.current.risen = fromWait
    }

    const time = (performance.now() - run.current.startedAt) / 1000

    if (waiting) {
      waitSpin(die, (performance.now() - run.current.waitAt) / 1000)
      if (run.current.risen) rest(die)
      else {
        rise(die, time)
        if (time >= RISE_TIME) run.current.risen = true
      }
      return
    }

    spin(die, roll, time)

    if (time < ROLL_TIME) {
      if (run.current.risen) rest(die)
      else rise(die, time)
      return
    }

    run.current.risen = true
    hover(die, time)

    if (!run.current.finished) {
      run.current.finished = true
      onDone()
    }
  })

  return body
}
