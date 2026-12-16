export type CombatantType = "player" | "npc" | "monster"

export interface ICombatant {
  id: string
  name: string
  type: CombatantType
  hp: number
  maxHp: number
  feetFromPlayer: number
  positionFeet: number
  initiative: number
  order?: number
  isOut: boolean
  isPlayerTurn?: boolean
  actionUsed: boolean
  bonusActionUsed: boolean
  reactionUsed: boolean
  movementUsedFeet: number
  speed: number
  playerId: string | null
  deathSaveSuccess?: number
  deathSaveFail?: number
  isStable?: boolean
  dead?: boolean
  conditions?: string[]
}

export interface IWeaponProperty {
  type: "range" | "twoHanded" | "damage" | string
  text: string
  normal?: number
  long?: number
  dice?: string
  damageType?: string
}

export interface IWeaponSlot {
  id: string
  name: string
  properties: IWeaponProperty[]
}

export interface IEncounter {
  id: string
  active: boolean
  round: number
  isPlayerTurn: boolean
  combatants: ICombatant[]
  log: ICombatLogEntry[]
}

export type TEncounterOutcome = "victory" | "captured" | "defeat" | "fled" | "abandoned"
export type THeroFate = "dead" | "stable" | "revived"

export interface IEncounterMonsterRef {
  name: string
  catalogKey: string
}

export interface ICombatOutcome {
  victory: boolean
  outcome?: TEncounterOutcome
  defeated: string[]
  survivors: string[]
  defeatedMonsters: IEncounterMonsterRef[]
  capturedBy?: string[]
  leftEnemies?: IEncounterMonsterRef[]
  heroSurvived?: boolean
  heroFate?: THeroFate
}

export type TRollMode = "normal" | "advantage" | "disadvantage"
export type TDamageModifierKind = "resistance" | "vulnerability" | "immunity"
export type TAttackOutcome = "hit" | "miss" | "crit" | "autocrit" | "nat1"

export interface IAttackRollMeta {
  natural: number
  modifier: number
  total: number
  rolls?: number[]
  rollMode?: TRollMode
}

export interface IDamageBreakdown {
  rolls: number[]
  bonus: number
}

export interface IAttackDamageMeta {
  total: number
  raw: number
  damageType: string
  breakdown: IDamageBreakdown
  modifiers?: TDamageModifierKind[]
}

export interface IMultiattackMeta {
  name: string
  index: number
  count: number
}

export interface IAttackLogMeta {
  kind: "attack"
  attacker: string
  target: string
  weapon?: string
  attackName?: string
  outcome: TAttackOutcome
  d20: IAttackRollMeta
  targetAc: number
  damage?: IAttackDamageMeta
  hpBefore?: number
  hpAfter?: number
  effects?: string[]
  isOpportunityAttack?: boolean
  targetIsOut?: boolean
  multiattack?: IMultiattackMeta
}

export interface IMoveLogMeta {
  kind: "move"
  actor: string
  target?: string
  action: "approach" | "retreat" | "move_away"
  movedFeet: number
  positionBefore: number
  positionAfter: number
  fled?: boolean
  interruptedByOpportunity?: boolean
  opportunityAttacks?: IAttackLogMeta[]
}

export interface IDeathSaveLogMeta {
  kind: "death_save"
  actor: string
  roll: number
  success: boolean
  isNat1: boolean
  isNat20: boolean
  deathSaveSuccess: number
  deathSaveFail: number
  isDead: boolean
  isStable: boolean
  isRevived: boolean
}

export interface IOutLogMeta {
  kind: "out"
  name: string
  reason?: "hp" | "death" | "fled" | "left"
  catalogKey?: string
}

export interface IBonusLogMeta {
  kind: "bonus"
  actor: string
  bonusKind: string
  trait?: string
  target?: string
  movedFeet?: number
  hidden?: boolean
}

export interface IStableLogMeta {
  kind: "stable"
  actor: string
}

export interface IMasterSayLogMeta {
  kind: "master_say"
}

export interface IPlayerInputLogMeta {
  kind: "player_input"
}

export type TMonsterTurnEvent = IAttackLogMeta | IMoveLogMeta | IOutLogMeta | IBonusLogMeta

export interface IMonsterTurnLogMeta {
  kind: "monster_turn"
  say?: string
  events: TMonsterTurnEvent[]
}

export type TCombatLogMeta =
  | IAttackLogMeta
  | IMoveLogMeta
  | IDeathSaveLogMeta
  | IOutLogMeta
  | IBonusLogMeta
  | IStableLogMeta
  | IMasterSayLogMeta
  | IPlayerInputLogMeta
  | IMonsterTurnLogMeta

export interface ICombatLogEntry {
  id: string
  timestamp: number
  message: string
  actorName?: string
  meta?: TCombatLogMeta
}

export interface ICombatToolCall {
  name: string
  ok?: boolean
  result?: unknown
}

export interface IApiLogEntry {
  id?: string
  actorName?: string | null
  message: string
  meta?: unknown
  createdAt?: string | Date
  timestamp?: number
}

export interface IApiParticipant {
  id: string
  kind: "player" | "npc" | "monster"
  displayName: string
  hpCurrent: number
  hpMax: number
  initiative: number
  order?: number
  feetFromPlayer: number
  positionFeet: number
  isOut: boolean
  playerId: string | null
  npcId: string | null
  monsterInstanceId: string | null
  actionUsed?: boolean
  bonusActionUsed?: boolean
  reactionUsed?: boolean
  movementUsedFeet?: number
  speed?: number
  deathSaveSuccess?: number
  deathSaveFail?: number
  isStable?: boolean
  dead?: boolean
  conditions?: string[]
}

export interface IApiEncounter {
  encounterId: string
  round: number
  currentTurnIndex: number
  status: string
  currentParticipantId: string | null
  isPlayerTurn: boolean
  participants: IApiParticipant[]
  log?: IApiLogEntry[]
}

export interface IApiEncounterResponse {
  hasActiveEncounter: boolean
  encounter: IApiEncounter | null
  encounterResult?: ICombatOutcome | null
}

export interface IEndedCombat {
  encounterId: string
  result: ICombatOutcome
}
