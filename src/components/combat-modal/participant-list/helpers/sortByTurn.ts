import type { ICombatant } from "../../types"

export const sortByTurn = (combatants: ICombatant[]) =>
  [...combatants].sort((a, b) => {
    if (typeof a.order === "number" && typeof b.order === "number" && a.order !== b.order)
      return a.order - b.order
    return b.initiative - a.initiative
  })
