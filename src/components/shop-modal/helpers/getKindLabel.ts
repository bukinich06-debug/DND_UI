const KNOWN_KINDS = [
  "weapon",
  "armor",
  "shield",
  "tool",
  "gear",
  "consumable",
  "treasure",
  "key",
  "junk",
  "quest",
  "other",
] as const

type KindKey = (typeof KNOWN_KINDS)[number]

const isKnownKind = (kind: string): kind is KindKey =>
  (KNOWN_KINDS as readonly string[]).includes(kind)

export const getKindLabel = (
  t: (key: `kinds.${KindKey}`) => string,
  kind: string,
): string => {
  if (isKnownKind(kind)) return t(`kinds.${kind}`)
  return t("kinds.other")
}
