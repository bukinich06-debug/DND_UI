import type {
  IActiveCombatState,
  ICampaignInfo,
  ILocationMonster,
  IQuest,
} from "@/components/shared/world-data"

export interface ISituationPanelProps {
  open: boolean
  onToggle: () => void
  locationEpoch: number
  worldEpoch: number
  campaign: ICampaignInfo | null
  quests: IQuest[]
  monsters: ILocationMonster[]
  combatState: IActiveCombatState | null
  loading?: boolean
  selectedNpcId?: string | null
  canAct?: boolean
  onSelectNpc: (npcId: string, npcName: string) => void
  onMoveToExit: (exitName: string) => void
  onOpenJournal: () => void
}
