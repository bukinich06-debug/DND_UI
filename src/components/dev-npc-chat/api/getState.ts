import type { INpcChatTestState } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"
import { parseState } from "./parseState"

interface IGetStateParams {
  campaignId: string
  npcId: string
  playerId: string
  signal?: AbortSignal
}

export const getState = async ({
  campaignId,
  npcId,
  playerId,
  signal,
}: IGetStateParams): Promise<INpcChatTestState> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/test/npc-chat/state", baseUrl)
  url.searchParams.set("campaignId", campaignId)
  url.searchParams.set("npcId", npcId)
  url.searchParams.set("playerId", playerId)

  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось загрузить состояние NPC."),
    )

  const state = parseState(await res.json())
  if (!state) throw new Error("Некорректный ответ состояния NPC.")
  return state
}
