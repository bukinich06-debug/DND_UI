export interface IShopScenario {
  id: string
  name: string
  description: string
  coinsCp: number
  specialtyName?: string
  specialtyKey?: string
  emptyStock?: boolean
  itemsCount?: number
}

export interface IShopSession {
  scenarioId: string
  campaignId: string
  playerId: string
  npcId: string
}

/** Stable fixture IDs from DND_AI test shop (ensureTestFixture). */
export const TEST_SHOP_CAMPAIGN_ID = "cmtestcampaignshop0001"
export const TEST_SHOP_PLAYER_ID = "cmtestplayershop00001"
export const TEST_SHOP_NPC_ID = "cmtestnpcshop00000001"
