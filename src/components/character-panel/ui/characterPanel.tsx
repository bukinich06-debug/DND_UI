"use client"

import type { ReactNode } from "react"
import { useTranslations } from "next-intl"
import { AbilityCard } from "../ability-card"
import { BarStat } from "@/components/shared/bar-stat"
import {
  IconHeart,
  IconStar,
  IconUser,
} from "@/components/shared/icon"
import { Purse } from "@/components/shared/purse"
import type { IInventoryItem } from "@/components/shared/types"
import { abilityMod, formatBonus } from "../helpers/abilityMod"
import { xpToNext } from "../helpers/xpToNext"
import type { ICharacterPanelProps } from "../types"
import { getEquipmentSubtitle } from "../helpers/getEquipmentSubtitle"
import { getSlotIcon } from "../helpers/getSlotIcon"

const EQUIP_SLOTS = ["mainHand", "offHand", "ranged", "armor"] as const
const MAX_BAG_CHIPS = 4

const bagPriority = (item: IInventoryItem): number => {
  if (item.kind === "consumable") return 0
  if (item.category === "quest" || item.kind === "key") return 1
  return 2
}

export const CharacterPanel = ({
  player,
  items,
  loading,
  onInventory,
  onCharacterSheet,
  onJournal,
}: ICharacterPanelProps) => {
  const t = useTranslations("character")
  const tNav = useTranslations("nav")
  const tInv = useTranslations("inventory")
  const tCombat = useTranslations("combat")

  const translateDamageType = (damageType: string) => {
    const key = damageType.toLowerCase()
    return tCombat.has(`damageType.${key}`)
      ? tCombat(`damageType.${key}`)
      : damageType
  }

  const tabs = (
    <div className="shrink-0 border-t border-border bg-background/90 px-4 py-3">
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={onCharacterSheet}
          disabled={!player}
          className="flex cursor-pointer items-center justify-center gap-1 border border-border bg-panel py-2 font-sans text-xs text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {tNav("character")}
        </button>
        <button
          type="button"
          onClick={onJournal}
          className="flex cursor-pointer items-center justify-center gap-1 border border-border bg-panel py-2 font-sans text-xs text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground"
        >
          {tNav("journal")}
        </button>
        <button
          type="button"
          onClick={onInventory}
          className="flex cursor-pointer items-center justify-center gap-1 border border-border bg-panel py-2 font-sans text-xs text-foreground-dim transition-colors hover:border-gold/60 hover:text-foreground"
        >
          {tNav("inventory")}
        </button>
      </div>
    </div>
  )

  if (!player) {
    return (
      <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-border bg-background">
        <div className="flex flex-1 flex-col gap-4 px-4 py-5">
          {loading ? (
            <>
              <div className="flex items-center gap-3">
                <div className="skeleton-block size-[50px] shrink-0" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="skeleton-block h-5 w-32" />
                  <div className="skeleton-block h-3.5 w-24" />
                </div>
              </div>
              <div className="skeleton-block h-5 w-full" />
              <div className="grid grid-cols-3 gap-2">
                <div className="skeleton-block h-12" />
                <div className="skeleton-block h-12" />
                <div className="skeleton-block h-12" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton-block h-14" />
                ))}
              </div>
            </>
          ) : null}
        </div>
        {tabs}
      </aside>
    )
  }

  const classKey = player.className.toLowerCase()
  const translatedClass = t.has(`classes.${classKey}`)
    ? t(`classes.${classKey}`)
    : player.className
  const classLabel = player.subclass
    ? `${translatedClass} (${player.subclass})`
    : translatedClass
  const init = player.initiativeBonus ?? abilityMod(player.dex)

  const portrait: ReactNode = player.portraitUrl ? (
    <img
      src={player.portraitUrl}
      alt={player.name}
      className="size-[50px] shrink-0 border border-gold/50 object-cover"
    />
  ) : (
    <div className="flex size-[50px] shrink-0 items-center justify-center border border-gold/40 bg-panel-alt text-gold">
      <IconUser />
    </div>
  )

  const equippedEntries = EQUIP_SLOTS.map((slot) => ({
    slot,
    item: items.find((i) => i.equipSlot === slot) ?? null,
  })).filter((entry): entry is { slot: (typeof EQUIP_SLOTS)[number]; item: IInventoryItem } =>
    Boolean(entry.item),
  )

  const bagItems = items
    .filter((i) => !i.equipped && !i.equipSlot)
    .sort((a, b) => bagPriority(a) - bagPriority(b))

  const visibleBag = bagItems.slice(0, MAX_BAG_CHIPS)
  const extraBagCount = Math.max(0, bagItems.length - visibleBag.length)

  const hasConditions =
    player.conditions.length > 0 ||
    player.hpTemp > 0 ||
    player.exhaustionLevel > 0

  return (
    <aside className="flex h-full w-[272px] shrink-0 flex-col border-r border-border bg-background">
      {/* Header: Portrait & Name */}
      <div className="shrink-0 border-b border-border px-4 py-4">
        <button
          type="button"
          onClick={onCharacterSheet}
          className="flex w-full cursor-pointer items-center gap-3 border-none bg-transparent p-0 text-left"
          title={tNav("character")}
        >
          {portrait}
          <div className="min-w-0 flex-1">
            <div className="truncate font-serif text-xl font-bold leading-tight text-foreground">
              {player.name}
            </div>
            <div className="mt-0.5 truncate font-sans text-xs text-muted">
              {t("classLevel", { className: classLabel, level: player.level })}
            </div>
            {player.inspiration && (
              <div className="mt-0.5 flex items-center gap-1 text-gold">
                <IconStar />
              </div>
            )}
          </div>
        </button>
      </div>

      {/* Scrollable Middle */}
      <div className="scrollable min-h-0 flex-1">
        {/* HP, XP, AC/Prof/Init, Purse */}
        <div className="flex flex-col gap-2.5 border-b border-border px-4 py-3">
          <BarStat
            label={t("hp")}
            current={player.hpCurrent}
            max={player.hpMax}
            color="#5cb85c"
            icon={<IconHeart />}
          />
          {player.xp !== null && (
            <BarStat
              label={t("xp")}
              current={player.xp}
              max={xpToNext(player.level)}
              color="#5a7fc9"
            />
          )}

          <div className="mt-0.5 grid grid-cols-3 gap-2">
            <div className="border border-border bg-panel px-1.5 py-1.5 text-center">
              <div className="font-sans text-[10px] uppercase tracking-wider text-muted">
                {t("ac")}
              </div>
              <div className="font-mono text-base font-semibold text-foreground">
                {player.ac}
              </div>
            </div>
            <div className="border border-border bg-panel px-1.5 py-1.5 text-center">
              <div className="font-sans text-[10px] uppercase tracking-wider text-muted">
                {t("prof")}
              </div>
              <div className="font-mono text-base font-semibold text-gold">
                {formatBonus(player.proficiencyBonus)}
              </div>
            </div>
            <div className="border border-border bg-panel px-1.5 py-1.5 text-center">
              <div className="font-sans text-[10px] uppercase tracking-wider text-muted">
                {t("init")}
              </div>
              <div className="font-mono text-base font-semibold text-foreground">
                {formatBonus(init)}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="font-sans text-[11px] uppercase tracking-wider text-muted">
              {t("purse")}
            </span>
            <Purse className="font-mono text-[13px] text-gold" />
          </div>
        </div>

        {/* Ability Scores */}
        <div className="border-b border-border px-4 py-3">
          <div className="mb-2 font-sans text-[11px] uppercase tracking-widest text-muted">
            {t("abilityScores")}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <AbilityCard name={t("abilities.str")} score={player.str} />
            <AbilityCard name={t("abilities.dex")} score={player.dex} />
            <AbilityCard name={t("abilities.con")} score={player.con} />
            <AbilityCard name={t("abilities.int")} score={player.int} />
            <AbilityCard name={t("abilities.wis")} score={player.wis} />
            <AbilityCard name={t("abilities.cha")} score={player.cha} />
          </div>
        </div>

        {/* Equipment + Real Bag Items */}
        <div className="flex flex-col gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center justify-between">
            <span className="font-sans text-[11px] uppercase tracking-widest text-muted">
              {t("equipment")}
            </span>
            <button
              type="button"
              onClick={onInventory}
              className="cursor-pointer border-none bg-transparent p-0 font-sans text-[11px] text-gold hover:underline"
            >
              {tNav("inventory")}
            </button>
          </div>

          {equippedEntries.length === 0 ? (
            <p className="m-0 font-sans text-xs text-muted">
              {t("noEquipment")}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {equippedEntries.map(({ slot, item }) => {
                const subtitle = getEquipmentSubtitle(item, {
                  translateDamageType,
                  acLabel: t("ac"),
                })
                return (
                  <div key={slot} className="flex items-center gap-2">
                    <span className="shrink-0 text-gold">
                      {getSlotIcon(slot)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-sans text-[13px] text-foreground">
                        {item.name}
                      </div>
                      <div className="truncate font-sans text-xs text-muted">
                        {subtitle || tInv(`equipSlot.${slot}`)}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {visibleBag.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {visibleBag.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={onInventory}
                  className={`cursor-pointer border px-2 py-0.5 font-sans text-xs transition-colors hover:border-gold/60 hover:text-foreground ${
                    item.category === "quest" || item.kind === "key"
                      ? "border-gold/40 bg-gold/10 text-gold"
                      : "border-border bg-panel-alt text-foreground-dim"
                  }`}
                >
                  {item.name}
                  {item.qty > 1 ? ` ×${item.qty}` : ""}
                </button>
              ))}
              {extraBagCount > 0 && (
                <button
                  type="button"
                  onClick={onInventory}
                  className="cursor-pointer border border-border bg-transparent px-2 py-0.5 font-sans text-xs text-muted hover:border-border-light hover:text-foreground"
                >
                  {t("moreItems", { count: extraBagCount })}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Conditions (only rendered when present) */}
        {hasConditions && (
          <div className="border-b border-border px-4 py-3">
            <div className="mb-1.5 font-sans text-[11px] uppercase tracking-widest text-muted">
              {t("conditions")}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {player.hpTemp > 0 && (
                <span className="border border-xp/50 bg-xp/15 px-2 py-0.5 font-mono text-xs text-foreground">
                  {t("tempHp", { amount: player.hpTemp })}
                </span>
              )}
              {player.exhaustionLevel > 0 && (
                <span className="border border-combat/60 bg-combat/15 px-2 py-0.5 font-sans text-xs text-combat">
                  {t("exhaustion", { level: player.exhaustionLevel })}
                </span>
              )}
              {player.conditions.map((condition) => (
                <span
                  key={condition}
                  className="border border-border bg-panel-alt px-2 py-0.5 font-sans text-xs text-gold"
                >
                  {condition}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {tabs}
    </aside>
  )
}
