"use client"

import { useTranslations } from "next-intl"
import type {
  IAttackLogMeta,
  ICombatLogEntry,
  IMoveLogMeta,
  TMonsterTurnEvent,
} from "../../../types"
import { LogTip } from "./logTip"
import {
  attackClass,
  attackTipLines,
  compactAttack,
  compactOpportunityAttack,
  deathSaveTipLines,
  type TLogT,
} from "../helpers/formatLogTip"
import {
  groupTurnEvents,
  isMixedMultiattack,
  multiattackIntro,
  strikeText,
} from "../helpers/formatMultiattack"

interface ILogEntryProps {
  entry: ICombatLogEntry
}

const ActorName = ({ name, align }: { name?: string; align?: "right" }) => {
  if (!name) return null
  return (
    <div
      className={
        align === "right"
          ? "mb-0.5 text-right font-sans text-xs font-semibold text-muted"
          : "mb-0.5 font-sans text-xs font-semibold text-accent"
      }
    >
      {name}
    </div>
  )
}

const AttackBody = ({ meta, text, t }: { meta: IAttackLogMeta; text: string; t: TLogT }) => (
  <LogTip lines={attackTipLines(meta, t)} label={t("log.details")}>
    <div className={`font-sans text-sm ${attackClass(meta.outcome)}`}>{text}</div>
  </LogTip>
)

const MoveBody = ({ meta, text, t }: { meta: IMoveLogMeta; text: string; t: TLogT }) => (
  <div>
    <div className="font-sans text-sm text-foreground">{text}</div>
    {meta.opportunityAttacks?.map((attack, index) => (
      <div key={`${attack.attacker}-${attack.target}-${index}`} className="mt-1 pl-3">
        <ActorName name={attack.attacker} />
        <AttackBody meta={attack} text={compactOpportunityAttack(attack, t)} t={t} />
      </div>
    ))}
  </div>
)

const EventBody = ({ event, t }: { event: TMonsterTurnEvent; t: TLogT }) => {
  if (event.kind === "attack") return <AttackBody meta={event} text={compactAttack(event, t)} t={t} />
  if (event.kind === "move") return <MoveBody meta={event} text={compactAttackMove(event, t)} t={t} />
  return <div className="font-sans text-sm text-muted">{compactNeutral(event, t)}</div>
}

const MultiattackBody = ({ attacks, t }: { attacks: IAttackLogMeta[]; t: TLogT }) => {
  const mixed = isMixedMultiattack(attacks)
  return (
    <div>
      <div className="font-sans text-sm text-muted">{multiattackIntro(attacks, t)}</div>
      {attacks.map((attack) => (
        <div key={`${attack.attacker}-${attack.multiattack?.index ?? attack.attackName}`} className="mt-1">
          <AttackBody
            meta={attack}
            text={strikeText(attack, attack.multiattack?.index ?? 1, mixed, t)}
            t={t}
          />
        </div>
      ))}
    </div>
  )
}

const compactAttackMove = (meta: IMoveLogMeta, t: TLogT) => {
  if (meta.interruptedByOpportunity)
    return meta.action === "approach" ? t("log.moveInterruptedApproach") : t("log.moveInterruptedRetreat")
  if (meta.fled) return t("log.fled")
  if (meta.action === "approach") return t("log.moveApproach", { feet: meta.movedFeet })
  if (meta.action === "retreat") return t("log.moveRetreat", { feet: meta.movedFeet })
  return t("log.moveAway", { feet: meta.movedFeet })
}

const compactNeutral = (event: TMonsterTurnEvent, t: TLogT) => {
  if (event.kind === "out") {
    if (event.reason === "left") return t("log.left")
    if (event.reason === "fled") return t("log.fled")
    if (event.reason === "death") return t("log.died")
    return t("log.out")
  }
  if (event.kind === "bonus") return event.trait || t("log.bonus")
  return ""
}

export const LogEntry = ({ entry }: ILogEntryProps) => {
  const t = useTranslations("combat")
  const logT = t as unknown as TLogT
  const meta = entry.meta

  if (meta?.kind === "player_input") {
    return (
      <div className="mb-3 flex justify-end">
        <div className="max-w-[80%] rounded border border-border bg-panel-alt p-3">
          <ActorName name={entry.actorName || t("playerInput")} align="right" />
          <div className="whitespace-pre-wrap font-sans text-sm text-foreground">{entry.message}</div>
        </div>
      </div>
    )
  }

  if (meta?.kind === "master_say") {
    return (
      <div className="mb-3 rounded border border-accent/30 bg-accent/10 p-3">
        <ActorName name={entry.actorName || t("combatMaster")} />
        <div className="font-sans text-sm text-foreground">{entry.message}</div>
      </div>
    )
  }

  if (meta?.kind === "monster_turn") {
    const blocks = groupTurnEvents(meta.events)
    return (
      <div className="mb-3">
        <ActorName name={entry.actorName} />
        {meta.say && <div className="font-sans text-sm italic text-foreground">«{meta.say}»</div>}
        {blocks.map((block, index) => {
          if (block.kind === "multiattack")
            return (
              <div key={`multi-${index}`} className="mt-1">
                <MultiattackBody attacks={block.attacks} t={logT} />
              </div>
            )
          return (
            <div key={`${block.event.kind}-${index}`} className="mt-1">
              <EventBody event={block.event} t={logT} />
            </div>
          )
        })}
        {blocks.length === 0 && !meta.say && (
          <div className="font-sans text-sm text-foreground">{entry.message}</div>
        )}
      </div>
    )
  }

  if (meta?.kind === "attack") {
    return (
      <div className="mb-3">
        <ActorName name={entry.actorName} />
        <AttackBody meta={meta} text={entry.message} t={logT} />
      </div>
    )
  }

  if (meta?.kind === "move") {
    return (
      <div className="mb-3">
        <ActorName name={entry.actorName} />
        <MoveBody
          meta={meta}
          text={meta.interruptedByOpportunity ? compactAttackMove(meta, logT) : entry.message}
          t={logT}
        />
      </div>
    )
  }

  if (meta?.kind === "death_save") {
    return (
      <div className="mb-3">
        <ActorName name={entry.actorName} />
        <LogTip lines={deathSaveTipLines(meta, logT)} label={t("log.details")}>
          <div className="font-sans text-sm text-foreground">{entry.message}</div>
        </LogTip>
      </div>
    )
  }

  return (
    <div className="mb-3">
      <ActorName name={entry.actorName} />
      <div className="font-sans text-sm text-foreground">{entry.message}</div>
    </div>
  )
}
