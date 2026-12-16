import type { ICombatant } from "../../../types"

export const outStatus = (combatant: ICombatant): "left" | "fallen" | null => {
  if (combatant.type === "player") return null
  if (combatant.isOut && combatant.hp > 0) return "left"
  if (combatant.isOut || combatant.hp <= 0) return "fallen"
  return null
}
