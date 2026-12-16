import type {
  IAttackLogMeta,
  IDeathSaveLogMeta,
  TAttackOutcome,
} from "../../../types"
import { damageGenitive } from "./damageGenitive"

export type TLogT = (key: string, values?: Record<string, string | number>) => string

const signed = (n: number) => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`)

const isHitOutcome = (outcome: TAttackOutcome) =>
  outcome === "hit" || outcome === "crit" || outcome === "autocrit"

export const attackClass = (outcome: TAttackOutcome) =>
  isHitOutcome(outcome) ? "text-hp" : "text-red-400"

export const compactAttack = (meta: IAttackLogMeta, t: TLogT) => {
  const outcome = t(`log.outcome.${meta.outcome}`)
  if (!meta.damage || !isHitOutcome(meta.outcome)) return outcome
  return `${outcome}, ${meta.damage.total} ${damageGenitive(meta.damage.damageType)}`
}

export const compactOpportunityAttack = (meta: IAttackLogMeta, t: TLogT) =>
  `${t("log.opportunityAttack")}: ${compactAttack(meta, t)}`

const isNat1 = (meta: IAttackLogMeta) => meta.outcome === "nat1" || meta.d20.natural === 1

const d20Line = (meta: IAttackLogMeta, t: TLogT) => {
  const { d20 } = meta
  if (isNat1(meta)) return t("log.nat1")
  const natural = d20.natural === 20 ? t("log.nat20") : String(d20.natural)
  return `${natural} ${signed(d20.modifier)} = ${d20.total}`
}

const rollModeLine = (meta: IAttackLogMeta, t: TLogT) => {
  const { d20 } = meta
  if (d20.rollMode !== "advantage" && d20.rollMode !== "disadvantage") return null
  if (!d20.rolls || d20.rolls.length === 0) return null
  return `${t(`log.rollMode.${d20.rollMode}`)}: ${d20.rolls.join(" / ")}`
}

const damageLines = (meta: IAttackLogMeta, t: TLogT) => {
  const damage = meta.damage
  if (!damage) return []

  const type = damageGenitive(damage.damageType)
  const rolls = damage.breakdown.rolls.join(" + ")
  const bonus =
    damage.breakdown.bonus === 0 ? "" : ` ${signed(damage.breakdown.bonus)}`
  const raw = rolls ? `${rolls}${bonus} = ${damage.raw}` : String(damage.raw)
  const lines = [`${t("log.damage")}: ${raw} ${type}`]

  if (damage.modifiers)
    for (const modifier of damage.modifiers)
      lines.push(`${t(`log.modifier.${modifier}`)}: ${damage.raw} → ${damage.total}`)

  return lines
}

export const attackTipLines = (meta: IAttackLogMeta, t: TLogT) => {
  if (!meta.d20) return []
  const lines: string[] = []
  if (meta.isOpportunityAttack) lines.push(t("log.opportunityAttack"))
  lines.push(d20Line(meta, t))
  lines.push(t("log.vsAc", { ac: meta.targetAc }))
  const mode = rollModeLine(meta, t)
  if (mode) lines.push(mode)
  lines.push(...damageLines(meta, t))
  if (meta.hpBefore !== undefined && meta.hpAfter !== undefined)
    lines.push(t("log.hpChange", { before: meta.hpBefore, after: meta.hpAfter }))
  if (meta.effects) lines.push(...meta.effects)
  return lines
}

export const deathSaveTipLines = (meta: IDeathSaveLogMeta, t: TLogT) => {
  const lines = [
    t("log.deathSaveRoll", { roll: meta.roll }),
    t("log.deathSaveSuccess", { count: meta.deathSaveSuccess }),
    t("log.deathSaveFail", { count: meta.deathSaveFail }),
  ]
  if (meta.isNat1) lines.push(t("log.nat1"))
  else if (meta.isNat20) lines.push(t("log.nat20"))
  return lines
}
