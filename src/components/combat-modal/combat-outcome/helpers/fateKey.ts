import type { THeroFate } from "../../types"

export const fateKey = (fate: THeroFate | undefined, survived: boolean | undefined) => {
  if (fate === "dead" || survived === false) return "heroDied"
  if (fate === "revived") return "heroRevived"
  if (fate === "stable" || survived) return "heroSurvived"
  return null
}
