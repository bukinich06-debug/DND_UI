export const getDevInventoryApiEnv = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL
  if (!baseUrl) throw new Error("Не задан NEXT_PUBLIC_API_URL.")
  return { baseUrl }
}

export const readApiError = async (res: Response, fallback: string) => {
  if (res.status === 404)
    return "Тестовый API инвентаря недоступен. Включите ENABLE_DEV_TOOLS на сервере."
  try {
    const data = (await res.json()) as { error?: string }
    if (data.error) return data.error
  } catch {
    /* ignore */
  }
  return fallback
}
