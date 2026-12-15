const STORAGE_KEY = "dnd-shown-combat-outcomes"

const readIds = (): string[] => {
  if (typeof window === "undefined") return []
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === "string")
  } catch {
    return []
  }
}

export const isOutcomeShown = (encounterId: string) =>
  Boolean(encounterId) && readIds().includes(encounterId)

export const markOutcomeShown = (encounterId: string) => {
  if (typeof window === "undefined" || !encounterId) return
  const ids = readIds()
  if (ids.includes(encounterId)) return
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...ids, encounterId]))
}
