interface INpc {
  id: string
  name: string
  title?: string | null
}

export interface INpcAtLocation {
  npc: INpc
  role: string
  isPrimary: boolean
}
