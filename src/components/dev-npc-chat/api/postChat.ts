import type { IChatMessage, IChatReply, ICheckOutcome } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"

interface IPostChatParams {
  campaignId: string
  npcId: string
  playerId: string
  messages: Array<Pick<IChatMessage, "role" | "content">>
  checkOutcome?: ICheckOutcome
  signal?: AbortSignal
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value)

const parseReply = (value: unknown): IChatReply | null => {
  if (!isRecord(value)) return null
  if (typeof value.say !== "string") return null
  if (value.do !== null && value.do !== undefined && typeof value.do !== "string")
    return null
  if (typeof value.turnId !== "string") return null

  let check: IChatReply["check"] = null
  if (value.check !== null && value.check !== undefined) {
    if (!isRecord(value.check)) return null
    if (typeof value.check.skill !== "string" || typeof value.check.dc !== "number")
      return null
    check = {
      skill: value.check.skill,
      dc: value.check.dc,
      reason:
        typeof value.check.reason === "string"
          ? value.check.reason
          : value.check.reason === null
            ? null
            : undefined,
      knowledgeId:
        typeof value.check.knowledgeId === "string"
          ? value.check.knowledgeId
          : value.check.knowledgeId === null
            ? null
            : undefined,
    }
  }

  const toolCalls: IChatReply["toolCalls"] = []
  if (value.toolCalls !== undefined) {
    if (!Array.isArray(value.toolCalls)) return null
    for (const row of value.toolCalls) {
      if (!isRecord(row) || typeof row.name !== "string") return null
      toolCalls.push({
        name: row.name,
        args: row.args,
        result: row.result,
        error: typeof row.error === "string" ? row.error : undefined,
      })
    }
  }

  let openShop: IChatReply["openShop"]
  if (value.openShop !== undefined && value.openShop !== null) {
    if (!isRecord(value.openShop) || typeof value.openShop.specialtyKey !== "string")
      return null
    openShop = { specialtyKey: value.openShop.specialtyKey }
  }

  return {
    say: value.say,
    do: typeof value.do === "string" ? value.do : null,
    check,
    toolCalls,
    turnId: value.turnId,
    openShop,
  }
}

export const postChat = async ({
  campaignId,
  npcId,
  playerId,
  messages,
  checkOutcome,
  signal,
}: IPostChatParams): Promise<IChatReply> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/test/npc-chat", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      campaignId,
      npcId,
      playerId,
      messages,
      checkOutcome,
    }),
    signal,
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось получить ответ NPC."))

  const reply = parseReply(await res.json())
  if (!reply) throw new Error("Некорректный ответ NPC-чата.")
  return reply
}
