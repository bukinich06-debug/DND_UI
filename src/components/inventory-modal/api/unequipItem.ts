import { getItemsApiEnv, readApiError } from "./env"
import { apiFetch } from "@/components/shared/api"

interface IUnequipItemParams {
  itemId: string
}

export const unequipItem = async ({ itemId }: IUnequipItemParams) => {
  const { baseUrl } = getItemsApiEnv()
  const url = new URL("/api/items/unequip", baseUrl)
  const res = await apiFetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ itemId }),
  })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось снять предмет."))
}
