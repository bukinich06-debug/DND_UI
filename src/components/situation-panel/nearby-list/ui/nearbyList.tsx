"use client"

import { useTranslations } from "next-intl"
import { useNearby } from "../hooks/useNearby"

interface INearbyListProps {
  locationEpoch: number
  selectedNpcId?: string | null
  onSelectNpc?: (npcId: string, npcName: string) => void
}

const AVATAR_TONES = [
  "bg-[#3a2a24] text-[#e5b89b] border-[#5c4034]",
  "bg-[#25332b] text-[#9ed4b2] border-[#3a5444]",
  "bg-[#2c2a3b] text-[#b9b2e8] border-[#464263]",
  "bg-[#3b3322] text-[#e2c683] border-[#5e5033]",
  "bg-[#223238] text-[#95ccd9] border-[#35515b]",
]

const toneForName = (name: string) => {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}

export const NearbyList = ({
  locationEpoch,
  selectedNpcId,
  onSelectNpc,
}: INearbyListProps) => {
  const t = useTranslations("sidebar")
  const { npcs, loading, error } = useNearby(locationEpoch)

  if (loading)
    return (
      <div className="flex flex-col gap-2">
        <div className="skeleton-block h-12 w-full" />
        <div className="skeleton-block h-12 w-full" />
      </div>
    )
  if (error)
    return <div className="font-sans text-xs text-combat">{error}</div>
  if (npcs.length === 0)
    return <div className="font-sans text-xs text-muted">{t("nearbyEmpty")}</div>

  return (
    <div className="flex flex-col gap-1.5">
      {npcs.map((row) => {
        const isSelected = selectedNpcId === row.npc.id
        const roleKey = row.role.toLowerCase()
        const subtitle =
          row.npc.title?.trim() ||
          (t.has(`npcRoles.${roleKey}`) ? t(`npcRoles.${roleKey}`) : row.role)
        const initial = row.npc.name.trim().charAt(0).toUpperCase() || "?"

        return (
          <button
            key={row.npc.id}
            type="button"
            onClick={() => onSelectNpc?.(row.npc.id, row.npc.name)}
            className={`flex w-full cursor-pointer items-center gap-2.5 border px-2.5 py-2 text-left transition-colors ${
              isSelected
                ? "border-gold bg-panel-alt"
                : "border-border bg-panel hover:border-gold/50 hover:bg-panel-alt"
            }`}
          >
            <span
              className={`flex size-7 shrink-0 items-center justify-center rounded-full border font-serif text-sm font-bold ${toneForName(row.npc.name)}`}
            >
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <div className="truncate font-sans text-[13px] font-medium text-foreground">
                {row.npc.name}
              </div>
              {subtitle && (
                <div className="truncate font-sans text-xs text-muted">
                  {subtitle}
                </div>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
