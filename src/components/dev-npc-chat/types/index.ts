import type { IPurse } from "@/components/shared/types"

export type SourceMode = "presets" | "db"

export interface INpcChatPreset {
  id: string
  title: string
  description: string
  npcName: string
  npcRole: string
  initialRelation: number
  suggestedPrompts: string[]
}

export interface INpcChatTestState {
  npc: {
    id: string
    name: string
    role: string | null
    personality: string | null
    appearance: string | null
    shopSpecialtyKey: string | null
    coins?: IPurse
  }
  player: {
    id: string
    name: string
    coins?: IPurse
  }
  relation: {
    score: number
    stance?: string | null
    notes?: string | null
    [key: string]: unknown
  } | null
  knowledge: Array<{
    id: string
    topic: string
    visibility: string
    skill: string | null
    dc: number | null
    content: string
  }>
  memories: Array<{
    id: string
    summary: string
    importance: number | null
    createdAt: string
  }>
}

export interface INpcChatSession {
  campaignId: string
  playerId: string
  npcId: string
  presetId?: string
}

export interface IChatMessage {
  role: "user" | "assistant"
  content: string
  do?: string | null
  openShop?: { specialtyKey: string } | null
}

export interface IRequestedCheck {
  skill: string
  dc: number
  reason?: string | null
  knowledgeId?: string | null
}

export interface ICheckOutcome {
  skill: string
  dc: number
  roll: number
  modifier: number
  total: number
  passed: boolean
  knowledgeId?: string
}

export interface IToolCallLog {
  name: string
  args: unknown
  result?: unknown
  error?: string
}

export interface IChatReply {
  say: string
  do: string | null
  check: IRequestedCheck | null
  toolCalls: IToolCallLog[]
  turnId: string
  openShop?: { specialtyKey: string }
}

export interface IHookEntry {
  hook: string
  status: string
  startedAt?: string
  finishedAt?: string
  durationMs?: number
  result?: unknown
  error?: string
}

export interface IHookTurn {
  turnId: string
  status: string
  entries: IHookEntry[]
}

export interface ITurnTools {
  turnId: string
  tools: IToolCallLog[]
}

export interface IOption {
  id: string
  label: string
}

export interface ILogPlayer {
  id: string
  kind: "player"
  text: string
}

export interface ILogNpc {
  id: string
  kind: "npc"
  say: string
  do: string | null
  openShop?: { specialtyKey: string } | null
}

export interface ILogCheck {
  id: string
  kind: "check"
  check: IRequestedCheck
  outcome?: ICheckOutcome
}

export interface ILogSystem {
  id: string
  kind: "system"
  text: string
}

export type ILogItem = ILogPlayer | ILogNpc | ILogCheck | ILogSystem
