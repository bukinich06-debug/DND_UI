import type { IOption } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"

interface IGetNpcsParams {
  campaignId: string
  signal?: AbortSignal
}

export const getNpcs = async ({
  campaignId,
  signal,
}: IGetNpcsParams): Promise<IOption[]> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/npcs", baseUrl)
  url.searchParams.set("campaignId", campaignId)
  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось загрузить NPC."))

  const data: unknown = await res.json()
  if (!Array.isArray(data)) throw new Error("Некорректный ответ списка NPC.")

  const options: IOption[] = []
  for (const row of data) {
    if (!row || typeof row !== "object" || Array.isArray(row)) continue
    const item = row as Record<string, unknown>
    if (typeof item.id !== "string") continue
    const name =
      typeof item.name === "string" && item.name.trim() ? item.name : item.id
    const title =
      typeof item.title === "string" && item.title.trim() ? item.title : null
    options.push({
      id: item.id,
      label: title ? `${name} (${title})` : name,
    })
  }
  return options
}
