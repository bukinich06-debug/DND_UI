export const relationColor = (stance?: string | null, score?: number) => {
  const key = (stance || "").toLowerCase()
  if (key === "hostile" || (typeof score === "number" && score <= -3))
    return "border-combat text-combat"
  if (key === "cold" || (typeof score === "number" && score < 0))
    return "border-muted text-muted"
  if (key === "warm" || (typeof score === "number" && score >= 3 && score < 7))
    return "border-system text-system"
  if (key === "devoted" || (typeof score === "number" && score >= 7))
    return "border-xp text-xp"
  return "border-border-light text-foreground-dim"
}

export const visibilityColor = (visibility: string) => {
  const key = visibility.toLowerCase()
  if (key === "open") return "border-system bg-[#142014] text-system"
  if (key === "check") return "border-xp bg-[#141820] text-xp"
  if (key === "hidden") return "border-muted bg-panel-alt text-muted"
  return "border-border bg-panel text-foreground-dim"
}

export const hookStatusColor = (status: string) => {
  const key = status.toLowerCase()
  if (key === "done" || key === "complete") return "text-system"
  if (key === "failed" || key === "error") return "text-combat"
  return "text-[#d4a017]"
}
