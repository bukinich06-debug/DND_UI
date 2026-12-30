"use client"

import type { ReactNode } from "react"
import { DiceScene, type IRoll } from "@/components/dice-demo"

interface IDiceOverlayProps {
  roll: IRoll | null
  done: boolean
  waiting: boolean
  onDone: () => void
  children?: ReactNode
}

export const DiceOverlay = ({
  roll,
  done,
  waiting,
  onDone,
  children,
}: IDiceOverlayProps) => {
  if (!roll) return null

  const die = (
    <div className="h-[280px] w-[240px]">
      <DiceScene
        roll={roll}
        skin={roll.die.skin}
        done={done}
        waiting={waiting}
        onDone={onDone}
        cameraZ={5.2}
      />
    </div>
  )

  let content = die
  if (children) {
    content = (
      <div className="flex w-full flex-col items-center px-4">
        {die}
        {children}
      </div>
    )
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55)_0%,transparent_62%)]">
      {content}
    </div>
  )
}
