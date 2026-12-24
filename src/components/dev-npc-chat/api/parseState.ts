import type { IPurse } from "@/components/shared/types"
import type { INpcChatTestState } from "../types"

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value)

const parseCoins = (value: unknown): IPurse | undefined => {
  if (!isRecord(value)) return undefined
  if (
    typeof value.pp !== "number" ||
    typeof value.gp !== "number" ||
    typeof value.ep !== "number" ||
    typeof value.sp !== "number" ||
    typeof value.cp !== "number"
  )
    return undefined
  return {
    pp: value.pp,
    gp: value.gp,
    ep: value.ep,
    sp: value.sp,
    cp: value.cp,
  }
}

export const parseState = (value: unknown): INpcChatTestState | null => {
  if (!isRecord(value)) return null
  if (!isRecord(value.npc) || !isRecord(value.player)) return null

  const npc = value.npc
  const player = value.player
  if (typeof npc.id !== "string" || typeof npc.name !== "string") return null
  if (typeof player.id !== "string" || typeof player.name !== "string")
    return null

  if (!Array.isArray(value.knowledge) || !Array.isArray(value.memories))
    return null

  const knowledge: INpcChatTestState["knowledge"] = []
  for (const row of value.knowledge) {
    if (!isRecord(row)) return null
    if (
      typeof row.id !== "string" ||
      typeof row.topic !== "string" ||
      typeof row.visibility !== "string" ||
      typeof row.content !== "string"
    )
      return null
    if (row.skill !== null && row.skill !== undefined && typeof row.skill !== "string")
      return null
    if (row.dc !== null && row.dc !== undefined && typeof row.dc !== "number")
      return null
    knowledge.push({
      id: row.id,
      topic: row.topic,
      visibility: row.visibility,
      skill: typeof row.skill === "string" ? row.skill : null,
      dc: typeof row.dc === "number" ? row.dc : null,
      content: row.content,
    })
  }

  const memories: INpcChatTestState["memories"] = []
  for (const row of value.memories) {
    if (!isRecord(row)) return null
    if (
      typeof row.id !== "string" ||
      typeof row.summary !== "string" ||
      typeof row.createdAt !== "string"
    )
      return null
    if (
      row.importance !== null &&
      row.importance !== undefined &&
      typeof row.importance !== "number"
    )
      return null
    memories.push({
      id: row.id,
      summary: row.summary,
      importance: typeof row.importance === "number" ? row.importance : null,
      createdAt: row.createdAt,
    })
  }

  let relation: INpcChatTestState["relation"] = null
  if (value.relation !== null && value.relation !== undefined) {
    if (!isRecord(value.relation) || typeof value.relation.score !== "number")
      return null
    relation = {
      ...value.relation,
      score: value.relation.score,
      stance:
        typeof value.relation.stance === "string"
          ? value.relation.stance
          : value.relation.stance === null
            ? null
            : undefined,
      notes:
        typeof value.relation.notes === "string"
          ? value.relation.notes
          : typeof value.relation.note === "string"
            ? value.relation.note
            : value.relation.notes === null || value.relation.note === null
              ? null
              : undefined,
    }
  }

  return {
    npc: {
      id: npc.id,
      name: npc.name,
      role: typeof npc.role === "string" ? npc.role : null,
      personality: typeof npc.personality === "string" ? npc.personality : null,
      appearance: typeof npc.appearance === "string" ? npc.appearance : null,
      shopSpecialtyKey:
        typeof npc.shopSpecialtyKey === "string" ? npc.shopSpecialtyKey : null,
      coins: parseCoins(npc.coins),
    },
    player: {
      id: player.id,
      name: player.name,
      coins: parseCoins(player.coins),
    },
    relation,
    knowledge,
    memories,
  }
}
