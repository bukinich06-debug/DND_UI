import type { INpcChatPreset } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"

interface IGetPresetsParams {
  signal?: AbortSignal
}

const isPreset = (value: unknown): value is INpcChatPreset => {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.description === "string" &&
    typeof item.npcName === "string" &&
    typeof item.npcRole === "string" &&
    typeof item.initialRelation === "number" &&
    Array.isArray(item.suggestedPrompts) &&
    item.suggestedPrompts.every((p) => typeof p === "string")
  )
}

export const getPresets = async ({
  signal,
}: IGetPresetsParams = {}): Promise<INpcChatPreset[]> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/test/npc-chat/scenarios", baseUrl)
  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(
      await readApiError(res, "Не удалось загрузить пресеты NPC-чата."),
    )

  const data: unknown = await res.json()
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("Некорректный ответ списка пресетов.")

  const presets = (data as { presets?: unknown }).presets
  if (!Array.isArray(presets) || !presets.every(isPreset))
    throw new Error("Некорректный ответ списка пресетов.")

  return presets
}
