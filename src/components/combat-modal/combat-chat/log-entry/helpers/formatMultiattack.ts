import type { IAttackLogMeta, TMonsterTurnEvent } from "../../../types"
import { compactAttack, type TLogT } from "./formatLogTip"

type TTurnBlock =
  | { kind: "event"; event: TMonsterTurnEvent }
  | { kind: "multiattack"; attacks: IAttackLogMeta[] }

const attackLabel = (meta: IAttackLogMeta) => meta.attackName || meta.weapon

const uniqueLabels = (attacks: IAttackLogMeta[]) => {
  const labels = attacks
    .map(attackLabel)
    .filter((label): label is string => Boolean(label))
    .map((label) => label.toLowerCase())
  return [...new Set(labels)]
}

export const isMixedMultiattack = (attacks: IAttackLogMeta[]) => uniqueLabels(attacks).length > 1

const hitsPhrase = (count: number, t: TLogT) => {
  if (count === 1) return t("log.hits.one")
  if (count === 2) return t("log.hits.two")
  if (count === 3) return t("log.hits.three")
  if (count === 4) return t("log.hits.four")
  return t("log.hits.other", { count })
}

const INS_NOUN: Record<string, string> = {
  меч: "мечом",
  лук: "луком",
  арбалет: "арбалетом",
  секира: "секирой",
  скимитар: "скимитаром",
  копьё: "копьём",
  копье: "копьём",
}

const SOFT_INS = "кгхжшщч"

const insAdj = (adj: string) => {
  if (!adj.endsWith("ый") && !adj.endsWith("ий") && !adj.endsWith("ой")) return adj
  const stem = adj.slice(0, -2)
  const end = SOFT_INS.includes(stem.slice(-1)) ? "им" : "ым"
  return `${stem}${end}`
}

const insPhrase = (name: string) => {
  if (!/[а-яё]/i.test(name)) return name
  const parts = name.trim().split(/\s+/)
  const noun = parts[parts.length - 1]
  const inflectedNoun = INS_NOUN[noun] ?? noun
  if (parts.length === 1) return inflectedNoun
  return `${parts.slice(0, -1).map(insAdj).join(" ")} ${inflectedNoun}`
}

export const groupTurnEvents = (events: TMonsterTurnEvent[]): TTurnBlock[] => {
  const blocks: TTurnBlock[] = []
  let i = 0
  while (i < events.length) {
    const event = events[i]
    if (event.kind === "attack" && event.multiattack) {
      const attacks: IAttackLogMeta[] = []
      const name = event.multiattack.name
      while (i < events.length) {
        const next = events[i]
        if (next.kind !== "attack" || next.multiattack?.name !== name) break
        attacks.push(next)
        i += 1
      }
      blocks.push({ kind: "multiattack", attacks })
      continue
    }
    blocks.push({ kind: "event", event })
    i += 1
  }
  return blocks
}

export const multiattackIntro = (attacks: IAttackLogMeta[], t: TLogT) => {
  const labels = uniqueLabels(attacks)
  const hits = hitsPhrase(attacks.length, t)
  if (labels.length === 1) return t("log.multiattackSame", { hits, name: insPhrase(labels[0]) })
  if (labels.length > 1) return t("log.multiattackMixed", { names: labels.join(t("log.nameJoin")) })
  return t("log.multiattackBare", { hits })
}

export const strikeText = (meta: IAttackLogMeta, index: number, named: boolean, t: TLogT) => {
  const result = compactAttack(meta, t)
  const name = attackLabel(meta)?.toLowerCase()
  if (named && name) return t("log.strikeNamed", { index, name, result })
  return t("log.strike", { index, result })
}
