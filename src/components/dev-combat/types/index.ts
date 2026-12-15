export interface IScenarioEnemy {
  monster: string
  count: number
  distance: number
}

export interface IScenario {
  id: string
  name: string
  description: string | null
  enemies: IScenarioEnemy[]
}

export interface ICombatSession {
  campaignId: string
  playerId: string
  encounterId: string
}
