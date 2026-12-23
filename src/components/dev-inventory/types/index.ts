export interface IInventoryScenario {
  id: string
  name: string
  description: string
  coinsCp: number
  itemsCount: number
}

export interface IInventorySession {
  scenarioId: string
  campaignId: string
  playerId: string
}
