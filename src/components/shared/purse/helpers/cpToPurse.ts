import type { IPurse } from "@/components/shared/types"

const GP_CP = 100
const SP_CP = 10

export const cpToPurse = (cp: number): IPurse => {
  let rest = Math.abs(cp)
  const gp = Math.floor(rest / GP_CP)
  rest %= GP_CP
  const sp = Math.floor(rest / SP_CP)
  rest %= SP_CP
  return { pp: 0, gp, ep: 0, sp, cp: rest }
}
