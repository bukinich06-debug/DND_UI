interface ICoinLabels {
  gp: string
  sp: string
  cp: string
  free?: string
}

export const formatCoinsCp = (cp: number, labels: ICoinLabels): string => {
  if (cp === 0) return labels.free ?? "0"

  const gp = Math.floor(cp / 100)
  const sp = Math.floor((cp % 100) / 10)
  const cpRest = cp % 10

  const parts: string[] = []
  if (gp > 0) parts.push(`${gp} ${labels.gp}`)
  if (sp > 0) parts.push(`${sp} ${labels.sp}`)
  if (cpRest > 0) parts.push(`${cpRest} ${labels.cp}`)

  return parts.join(" ")
}
