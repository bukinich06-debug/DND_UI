import type { INpcChatSession, INpcChatTestState } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"
import { parseState } from "./parseState"

interface IResetScenarioParams {
  presetId: string
  signal?: AbortSignal
}

interface IResetResult {
  session: INpcChatSession
  state: INpcChatTestState
}

export const resetScenario = async ({
  presetId,
  signal,
}: IResetScenarioParams): Promise<IResetResult> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/test/npc-chat/reset", baseUrl)
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ presetId }),
    signal,
  })
  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось сбросить сценарий NPC-чата."),
    )

  const data: unknown = await res.json()
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Некорректный ответ сброса сценария.")

  const item = data as Record<string, unknown>
  if (
    typeof item.campaignId !== "string" ||
    typeof item.playerId !== "string" ||
    typeof item.npcId !== "string"
  )
    throw new Error("Некорректный ответ сброса сценария.")

  const state = parseState(item.state)
  if (!state) throw new Error("Некорректное состояние после сброса.")

  return {
    session: {
      campaignId: item.campaignId,
      playerId: item.playerId,
      npcId: item.npcId,
      presetId:
        typeof item.presetId === "string" ? item.presetId : presetId,
    },
    state,
  }
}
