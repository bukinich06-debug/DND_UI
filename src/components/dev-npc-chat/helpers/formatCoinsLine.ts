import type { IPurse } from "@/components/shared/types"

const UNITS = ["pp", "gp", "ep", "sp", "cp"] as const

interface ICoinLabels {
  pp: string
  gp: string
  ep: string
  sp: string
  cp: string
}

export const formatCoinsLine = (coins: IPurse, labels: ICoinLabels): string => {
  const parts = UNITS.filter((unit) => coins[unit] > 0).map(
    (unit) => `${coins[unit]} ${labels[unit]}`,
  )
  if (parts.length === 0) return `0 ${labels.cp}`
  return parts.join(" · ")
}
