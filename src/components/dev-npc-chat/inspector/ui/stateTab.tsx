"use client"

import { useTranslations } from "next-intl"
import { relationColor, visibilityColor } from "../../helpers/badgeColor"
import { formatCoinsLine } from "../../helpers/formatCoinsLine"
import { skillLabel } from "../../helpers/skillLabel"
import type { INpcChatTestState } from "../../types"

interface IStateTabProps {
  state: INpcChatTestState | null
  loading: boolean
}

export const StateTab = ({ state, loading }: IStateTabProps) => {
  const t = useTranslations("devNpcChat")
  const tCoins = useTranslations("coins")

  if (loading)
    return <p className="m-0 text-sm text-muted">{t("stateLoading")}</p>

  if (!state)
    return <p className="m-0 text-sm text-muted">{t("stateEmpty")}</p>

  const stance = state.relation?.stance
  const score = state.relation?.score
  const notes =
    typeof state.relation?.notes === "string"
      ? state.relation.notes
      : typeof state.relation?.note === "string"
        ? String(state.relation.note)
        : null

  const coinLabels = {
    pp: tCoins("pp"),
    gp: tCoins("gp"),
    ep: tCoins("ep"),
    sp: tCoins("sp"),
    cp: tCoins("cp"),
  }

  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="m-0 mb-2 font-sans text-[12px] font-semibold uppercase tracking-wide text-muted">
          {t("npcBlock")}
        </h3>
        <p className="m-0 mb-1 font-sans text-sm text-foreground">
          <span className="text-muted">{t("name")}:</span> {state.npc.name}
        </p>
        <p className="m-0 mb-1 font-sans text-sm text-foreground">
          <span className="text-muted">{t("role")}:</span>{" "}
          {state.npc.role || "—"}
        </p>
        {state.npc.personality && (
          <p className="m-0 mb-1 font-sans text-sm leading-relaxed text-narration">
            {state.npc.personality}
          </p>
        )}
        {state.npc.appearance && (
          <p className="m-0 font-sans text-[13px] leading-relaxed text-muted">
            {state.npc.appearance}
          </p>
        )}
      </section>

      <section>
        <h3 className="m-0 mb-2 font-sans text-[12px] font-semibold uppercase tracking-wide text-muted">
          {t("coinsBlock")}
        </h3>
        <p className="m-0 mb-1 font-mono text-[13px] text-foreground">
          <span className="text-muted">{t("playerCoins")}:</span>{" "}
          {state.player.coins
            ? formatCoinsLine(state.player.coins, coinLabels)
            : "—"}
        </p>
        <p className="m-0 font-mono text-[13px] text-foreground">
          <span className="text-muted">{t("npcCoins")}:</span>{" "}
          {state.npc.coins
            ? formatCoinsLine(state.npc.coins, coinLabels)
            : "—"}
        </p>
      </section>

      <section>
        <h3 className="m-0 mb-2 font-sans text-[12px] font-semibold uppercase tracking-wide text-muted">
          {t("relationBlock")}
        </h3>
        {state.relation ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm text-foreground">
                {score}
              </span>
              <span
                className={`border px-2 py-0.5 font-sans text-[12px] uppercase ${relationColor(stance, score)}`}
              >
                {stance || t("relationUnknown")}
              </span>
            </div>
            {notes && (
              <p className="m-0 font-sans text-[13px] text-narration">{notes}</p>
            )}
          </div>
        ) : (
          <p className="m-0 text-sm text-muted">{t("relationEmpty")}</p>
        )}
      </section>

      <section>
        <h3 className="m-0 mb-2 font-sans text-[12px] font-semibold uppercase tracking-wide text-muted">
          {t("knowledgeBlock")}
        </h3>
        {state.knowledge.length === 0 && (
          <p className="m-0 text-sm text-muted">{t("knowledgeEmpty")}</p>
        )}
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {state.knowledge.map((row) => (
            <li key={row.id} className="border border-border bg-background p-2.5">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="font-sans text-sm text-foreground">
                  {row.topic}
                </span>
                <span
                  className={`border px-1.5 py-0.5 font-mono text-[11px] uppercase ${visibilityColor(row.visibility)}`}
                >
                  {row.visibility}
                </span>
                {row.skill && (
                  <span className="font-mono text-[11px] text-muted">
                    {skillLabel(row.skill)}
                    {row.dc !== null ? ` DC ${row.dc}` : ""}
                  </span>
                )}
              </div>
              <p className="m-0 whitespace-pre-wrap font-sans text-[13px] leading-relaxed text-narration">
                {row.content || "—"}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 className="m-0 mb-2 font-sans text-[12px] font-semibold uppercase tracking-wide text-muted">
          {t("memoriesBlock")}
        </h3>
        {state.memories.length === 0 && (
          <p className="m-0 text-sm text-muted">{t("memoriesEmpty")}</p>
        )}
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {state.memories.map((row) => (
            <li key={row.id} className="border border-border bg-background p-2.5">
              <p className="m-0 mb-1 font-sans text-[13px] leading-relaxed text-narration">
                {row.summary}
              </p>
              <div className="font-mono text-[11px] text-muted">
                {row.importance !== null && (
                  <>
                    <span>
                      {t("importance")}: {row.importance}
                    </span>
                    <span> · </span>
                  </>
                )}
                <span>{new Date(row.createdAt).toLocaleString("ru-RU")}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
