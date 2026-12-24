import type { IHookTurn } from "../types"
import { getDevNpcChatApiEnv, readApiError } from "./env"

interface IGetHooksParams {
  turnId: string
  signal?: AbortSignal
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value)

const parseTurn = (value: unknown): IHookTurn | null => {
  if (value === null) return null
  if (!isRecord(value)) return null
  if (typeof value.turnId !== "string" || typeof value.status !== "string")
    return null
  if (!Array.isArray(value.entries)) return null

  const entries: IHookTurn["entries"] = []
  for (const row of value.entries) {
    if (!isRecord(row)) return null
    if (typeof row.hook !== "string" || typeof row.status !== "string")
      return null
    entries.push({
      hook: row.hook,
      status: row.status,
      startedAt: typeof row.startedAt === "string" ? row.startedAt : undefined,
      finishedAt: typeof row.finishedAt === "string" ? row.finishedAt : undefined,
      durationMs: typeof row.durationMs === "number" ? row.durationMs : undefined,
      result: row.result,
      error: typeof row.error === "string" ? row.error : undefined,
    })
  }

  return { turnId: value.turnId, status: value.status, entries }
}

/** Legacy shape from older DND_AI hooks route. */
const parseLegacyHooks = (
  turnId: string,
  hooks: unknown,
): IHookTurn | null => {
  if (!Array.isArray(hooks)) return null
  const entries: IHookTurn["entries"] = []
  for (const row of hooks) {
    if (!isRecord(row)) return null
    const hook =
      typeof row.hook === "string"
        ? row.hook
        : typeof row.name === "string"
          ? row.name
          : null
    if (!hook || typeof row.status !== "string") return null
    entries.push({
      hook,
      status: row.status,
      result: row.toolCalls ?? row.result,
      error: typeof row.error === "string" ? row.error : undefined,
    })
  }
  const terminal = entries.every(
    (e) => e.status === "done" || e.status === "failed",
  )
  const failed = entries.some((e) => e.status === "failed")
  return {
    turnId,
    status: !terminal ? "running" : failed ? "failed" : "done",
    entries,
  }
}

export const getHooks = async ({
  turnId,
  signal,
}: IGetHooksParams): Promise<IHookTurn | null> => {
  const { baseUrl } = getDevNpcChatApiEnv()
  const url = new URL("/api/test/npc-chat/hooks", baseUrl)
  url.searchParams.set("turnId", turnId)

  const res = await fetch(url, { signal })
  if (!res.ok)
    throw new Error(await readApiError(res, "Не удалось получить hooks."))

  const data: unknown = await res.json()
  if (!isRecord(data)) throw new Error("Некорректный ответ hooks.")

  if ("turn" in data) return parseTurn(data.turn)

  if ("hooks" in data) return parseLegacyHooks(turnId, data.hooks)

  throw new Error("Некорректный ответ hooks.")
}
