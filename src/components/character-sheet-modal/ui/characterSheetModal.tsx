"use client"

import { useTranslations } from "next-intl"
import { IconUser, IconX } from "@/components/shared/icon"
import type { IPlayer } from "@/components/character-panel/types"
import { abilityMod, formatBonus } from "@/components/character-panel/helpers/abilityMod"
import { AbilityCard } from "@/components/character-panel/ability-card"

interface ICharacterSheetModalProps {
  player: IPlayer
  onClose: () => void
}

const ABILITY_KEYS = ["str", "dex", "con", "int", "wis", "cha"] as const

interface IFeatureItem {
  name: string
  description?: string
}

const extractFeatures = (raw: unknown): IFeatureItem[] => {
  if (!Array.isArray(raw)) return []
  const out: IFeatureItem[] = []
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      out.push({ name: item.trim() })
    } else if (item && typeof item === "object") {
      const obj = item as Record<string, unknown>
      const name =
        typeof obj.name === "string"
          ? obj.name
          : typeof obj.title === "string"
            ? obj.title
            : null
      if (name) {
        const desc =
          typeof obj.description === "string"
            ? obj.description
            : typeof obj.text === "string"
              ? obj.text
              : undefined
        out.push({ name, description: desc })
      }
    }
  }
  return out
}

export const CharacterSheetModal = ({
  player,
  onClose,
}: ICharacterSheetModalProps) => {
  const tChar = useTranslations("character")
  const tSheet = useTranslations("characterSheet")

  const classKey = player.className.toLowerCase()
  const translatedClass = tChar.has(`classes.${classKey}`)
    ? tChar(`classes.${classKey}`)
    : player.className
  const classLabel = player.subclass
    ? `${translatedClass} (${player.subclass})`
    : translatedClass

  const init = player.initiativeBonus ?? abilityMod(player.dex)
  const features = extractFeatures(player.features)
  const profSkills = new Set(player.skillProf.map((s) => s.toLowerCase()))
  const expertSkills = new Set(player.skillExpertise.map((s) => s.toLowerCase()))
  const allKnownSkills = Array.from(new Set([...player.skillProf, ...player.skillExpertise]))
  const saveProfs = new Set(player.saveProf.map((s) => s.toLowerCase()))

  const translateValue = (
    group:
      | "speciesNames"
      | "backgrounds"
      | "languageNames"
      | "armorProficiencies"
      | "weaponProficiencies",
    value: string,
  ) => {
    const key = value.trim().toLowerCase().replace(/[\s_-]+/g, "_")
    return tSheet.has(group + "." + key) ? tSheet(group + "." + key) : value
  }

  const proficiencies = [
    ...player.armorProf.map((value) => translateValue("armorProficiencies", value)),
    ...player.weaponProf.map((value) => translateValue("weaponProficiencies", value)),
    ...player.toolProf,
  ]

  const formatSkillName = (skill: string) => {
    const key = skill.toLowerCase().replace(/[\s-]+/g, "_")
    return tSheet.has(`skills.${key}`) ? tSheet(`skills.${key}`) : skill
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-6 backdrop-blur-[4px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[86vh] w-full max-w-[740px] flex-col overflow-hidden border border-border-light bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            {player.portraitUrl ? (
              <img
                src={player.portraitUrl}
                alt={player.name}
                className="size-12 shrink-0 border border-gold/50 object-cover"
              />
            ) : (
              <div className="flex size-12 shrink-0 items-center justify-center border border-gold/50 bg-panel-alt text-gold">
                <IconUser />
              </div>
            )}
            <div>
              <h2 className="m-0 font-serif text-2xl font-bold leading-tight text-foreground">
                {player.name}
              </h2>
              <p className="m-0 mt-0.5 font-sans text-xs text-muted">
                {tChar("classLevel", { className: classLabel, level: player.level })}
                {player.species ? ` · ${translateValue("speciesNames", player.species)}` : ""}
                {player.background ? ` · ${translateValue("backgrounds", player.background)}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 cursor-pointer items-center justify-center border border-border bg-transparent text-muted hover:border-border-light hover:text-foreground"
            aria-label={tSheet("close")}
          >
            <IconX />
          </button>
        </div>

        <div className="scrollable flex-1 space-y-5 px-6 py-5">
          {/* Core Combat Stats */}
          <div className="grid grid-cols-5 gap-2">
            <div className="border border-border bg-panel-alt p-2.5 text-center">
              <div className="font-sans text-[11px] uppercase tracking-wider text-muted">
                {tChar("hp")}
              </div>
              <div className="font-mono text-base font-semibold text-hp">
                {player.hpCurrent}/{player.hpMax}
                {player.hpTemp > 0 ? ` (+${player.hpTemp})` : ""}
              </div>
            </div>
            <div className="border border-border bg-panel-alt p-2.5 text-center">
              <div className="font-sans text-[11px] uppercase tracking-wider text-muted">
                {tChar("ac")}
              </div>
              <div className="font-mono text-base font-semibold text-foreground">
                {player.ac}
              </div>
            </div>
            <div className="border border-border bg-panel-alt p-2.5 text-center">
              <div className="font-sans text-[11px] uppercase tracking-wider text-muted">
                {tSheet("speed")}
              </div>
              <div className="font-mono text-base font-semibold text-foreground">
                {player.speed} {tSheet("feet")}
              </div>
            </div>
            <div className="border border-border bg-panel-alt p-2.5 text-center">
              <div className="font-sans text-[11px] uppercase tracking-wider text-muted">
                {tChar("prof")}
              </div>
              <div className="font-mono text-base font-semibold text-gold">
                {formatBonus(player.proficiencyBonus)}
              </div>
            </div>
            <div className="border border-border bg-panel-alt p-2.5 text-center">
              <div className="font-sans text-[11px] uppercase tracking-wider text-muted">
                {tChar("init")}
              </div>
              <div className="font-mono text-base font-semibold text-foreground">
                {formatBonus(init)}
              </div>
            </div>
          </div>

          {/* Ability Scores */}
          <div>
            <h3 className="m-0 mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
              {tChar("abilityScores")}
            </h3>
            <div className="grid grid-cols-6 gap-2">
              {ABILITY_KEYS.map((key) => (
                <AbilityCard
                  key={key}
                  name={tChar(`abilities.${key}`)}
                  score={player[key]}
                />
              ))}
            </div>
          </div>

          {/* Saving Throws */}
          <div>
            <h3 className="m-0 mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
              {tSheet("savingThrows")}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {ABILITY_KEYS.map((key) => {
                const isProf = saveProfs.has(key)
                const bonus = abilityMod(player[key]) + (isProf ? player.proficiencyBonus : 0)
                return (
                  <div
                    key={key}
                    className="flex items-center justify-between border border-border bg-panel-alt px-3 py-1.5"
                  >
                    <span className="flex items-center gap-2 font-sans text-xs text-foreground-dim">
                      <span
                        className={`inline-block size-2 rounded-full ${
                          isProf ? "bg-gold" : "border border-border-light"
                        }`}
                      />
                      {tChar(`abilities.${key}`)}
                    </span>
                    <span className="font-mono text-xs font-medium text-foreground">
                      {formatBonus(bonus)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Skill Proficiencies */}
          <div>
            <h3 className="m-0 mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
              {tSheet("skillsTitle")}
            </h3>
            {allKnownSkills.length === 0 ? (
              <p className="m-0 font-sans text-xs text-muted">{tSheet("none")}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {allKnownSkills.map((skill) => {
                  const isExpert = expertSkills.has(skill.toLowerCase())
                  const isProf = profSkills.has(skill.toLowerCase())
                  return (
                    <span
                      key={skill}
                      className={`border px-2.5 py-1 font-sans text-xs ${
                        isExpert
                          ? "border-gold bg-gold/15 text-gold"
                          : isProf
                            ? "border-border-light bg-panel-alt text-foreground"
                            : "border-border bg-panel-alt text-muted"
                      }`}
                    >
                      {formatSkillName(skill)}
                      {isExpert ? ` (${tSheet("expertise")})` : ""}
                    </span>
                  )
                })}
              </div>
            )}
          </div>

          {/* Features */}
          {features.length > 0 && (
            <div>
              <h3 className="m-0 mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
                {tSheet("features")}
              </h3>
              <div className="flex flex-col gap-2">
                {features.map((feat, idx) => (
                  <div
                    key={`${feat.name}-${idx}`}
                    className="border border-border bg-panel-alt px-3.5 py-2.5"
                  >
                    <div className="font-sans text-sm font-medium text-foreground">
                      {feat.name}
                    </div>
                    {feat.description && (
                      <p className="mt-1 mb-0 font-sans text-xs leading-relaxed text-muted">
                        {feat.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages & Proficiencies */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="m-0 mb-1.5 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
                {tSheet("languages")}
              </h3>
              <p className="m-0 font-sans text-xs text-foreground-dim">
                {player.languages.length > 0
                  ? player.languages.map((language) => translateValue("languageNames", language)).join(", ")
                  : tSheet("none")}
              </p>
            </div>
            <div>
              <h3 className="m-0 mb-1.5 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
                {tSheet("proficiencies")}
              </h3>
              <p className="m-0 font-sans text-xs text-foreground-dim">
                {proficiencies.length > 0
                  ? proficiencies.join(", ")
                  : tSheet("none")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
