import type { ICombatant } from "../../types"

export const sortByTurn = (combatants: ICombatant[]) =>
  [...combatants].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    return b.initiative - a.initiative
  })
