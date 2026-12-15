"use client"

import type { ICombatant } from "../../types"
import { ParticipantCard } from "../participant-card"
import { sortByTurn } from "../helpers/sortByTurn"

interface IParticipantListProps {
  combatants: ICombatant[]
}

export const ParticipantList = ({ combatants }: IParticipantListProps) => {
  const playerCombatant = combatants.find((c) => c.type === "player")
  const playerPositionFeet = playerCombatant?.positionFeet ?? 0
  const sorted = sortByTurn(combatants)

  return (
    <div className="flex shrink-0 flex-row gap-3 overflow-x-auto border-b border-border p-3 md:w-[240px] md:flex-col md:overflow-x-hidden md:overflow-y-auto md:border-b-0 md:border-r md:p-4">
      {sorted.map((combatant) => (
        <ParticipantCard
          key={combatant.id}
          combatant={combatant}
          playerPositionFeet={playerPositionFeet}
        />
      ))}
    </div>
  )
}
