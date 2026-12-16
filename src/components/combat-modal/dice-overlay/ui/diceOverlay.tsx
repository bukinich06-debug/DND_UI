"use client"

import { DiceScene, type IRoll } from "@/components/dice-demo"

interface IDiceOverlayProps {
  roll: IRoll | null
  done: boolean
  onDone: () => void
}

export const DiceOverlay = ({ roll, done, onDone }: IDiceOverlayProps) => {
  if (!roll) return null

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      <div className="h-[480px] w-[420px]">
        <DiceScene
          roll={roll}
          skin={roll.die.skin}
          done={done}
          onDone={onDone}
          cameraZ={6}
        />
      </div>
    </div>
  )
}
