export type TimeOfDay =
  | "morning"
  | "noon"
  | "afternoon"
  | "evening"
  | "lateEvening"
  | "midnight"
  | "night"

export interface ICampaignInfo {
  id: string
  name: string
  dayIndex: number
  timeOfDay: TimeOfDay
}

export type QuestStatus = "available" | "active" | "done" | "failed"

export interface IQuest {
  id: string
  title: string
  status: Exclude<QuestStatus, "available">
  progress: string | null
  locationId: string | null
}

export interface ILocationMonster {
  id: string
  name: string
  catalogKey: string
  hpCurrent: number
  hpMax: number
}

export interface IMonstersAtLocation {
  locationId: string | null
  monsters: ILocationMonster[]
}

export interface IToastItem {
  id: string
  kind: "item" | "quest_new" | "quest_done"
  text: string
}

export interface IActiveCombatState {
  active: boolean
  round: number
  openCombat: () => void
}

export interface IQuickTalkSignal {
  npcId: string
  npcName: string
  seq: number
}
