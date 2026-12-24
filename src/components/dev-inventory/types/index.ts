import type { ItemKind } from "@/components/shared/types"

export interface ICatalogEntry {
  key: string
  name?: string
}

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

export interface IScenariosResponse {
  scenarios: IInventoryScenario[]
  catalog: ICatalogEntry[]
}

export interface ICreateCustomItemInput {
  campaignId: string
  playerId: string
  name: string
  kind: ItemKind
  description: string
  weight?: number | null
  quantity?: number
}

/** Stable fixture IDs from DND_AI test inventory (ensureTestFixture). */
export const TEST_INVENTORY_CAMPAIGN_ID = "cmtestcampaigninvent01"
export const TEST_INVENTORY_PLAYER_ID = "cmtestplayerinvent01"
