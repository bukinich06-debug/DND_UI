import type { IOption } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"

interface IGetCampaignsParams {
  signal?: AbortSignal
}

export const getCampaigns = async ({
  signal,
}: IGetCampaignsParams = {}): Promise<IOption[]> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/campaigns", baseUrl)
  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось загрузить кампании."))

  const data: unknown = await res.json()
  if (!Array.isArray(data)) throw new Error("Некорректный ответ списка кампаний.")

  const options: IOption[] = []
  for (const row of data) {
    if (!row || typeof row !== "object" || Array.isArray(row)) continue
    const item = row as Record<string, unknown>
    if (typeof item.id !== "string") continue
    const label =
      typeof item.name === "string" && item.name.trim()
        ? item.name
        : item.id
    options.push({ id: item.id, label })
  }
  return options
}
