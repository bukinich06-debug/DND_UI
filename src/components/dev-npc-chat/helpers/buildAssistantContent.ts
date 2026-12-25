import type { IChatReply, IToolCallLog } from "../types"

const COIN_UNITS = ["pp", "gp", "ep", "sp", "cp"] as const

const isMutatingTool = (name: string) =>
  name === "transfer_coins" ||
  name.includes("transfer") ||
  name.includes("give") ||
  name.includes("take")

const formatArgsHint = (args: unknown): string => {
  if (!args || typeof args !== "object" || Array.isArray(args)) return ""
  const obj = args as Record<string, unknown>
  const parts: string[] = []

  for (const unit of COIN_UNITS) {
    const value = obj[unit]
    if (typeof value === "number" && value > 0) parts.push(`${value} ${unit}`)
  }

  if (typeof obj.amount === "number") {
    const unit =
      typeof obj.currency === "string"
        ? obj.currency
        : typeof obj.unit === "string"
          ? obj.unit
          : ""
    parts.push(unit ? `${obj.amount} ${unit}` : String(obj.amount))
  }

  if (typeof obj.itemName === "string") parts.push(obj.itemName)
  else if (typeof obj.itemId === "string") parts.push(obj.itemId)

  if (parts.length > 0) return parts.join(" ")

  try {
    const raw = JSON.stringify(args)
    if (!raw || raw === "{}") return ""
    return raw.length > 80 ? `${raw.slice(0, 77)}…` : raw
  } catch {
    return ""
  }
}

const formatToolNote = (call: IToolCallLog): string | null => {
  if (call.error || !isMutatingTool(call.name)) return null
  const hint = formatArgsHint(call.args)
  if (call.name === "transfer_coins") {
    return hint
      ? `[Оплата проведена: transfer_coins ${hint}]`
      : "[Оплата проведена: transfer_coins]"
  }
  return hint
    ? `[Передача проведена: ${call.name} ${hint}]`
    : `[Передача проведена: ${call.name}]`
}

export const buildAssistantContent = (reply: IChatReply): string => {
  const parts: string[] = []
  if (reply.do?.trim()) parts.push(`*${reply.do.trim()}*`)
  if (reply.say?.trim()) parts.push(reply.say.trim())
  for (const call of reply.toolCalls) {
    const note = formatToolNote(call)
    if (note) parts.push(note)
  }
  return parts.join("\n") || "…"
}
