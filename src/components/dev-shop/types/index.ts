export interface IShopScenario {
  id: string
  name: string
  description: string
  coinsCp: number
  itemsCount: number
}

export interface IShopSession {
  scenarioId: string
  campaignId: string
  playerId: string
  npcId: string
}
