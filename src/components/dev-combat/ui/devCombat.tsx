"use client"

import { useTranslations } from "next-intl"
import { CombatModal } from "@/components/combat-modal"
import { useScenarios } from "../hooks/useScenarios"
import { useStartCombat } from "../hooks/useStartCombat"

export const DevCombat = () => {
  const t = useTranslations("devCombat")
  const { scenarios, selected, selectedId, setSelectedId, loading, error } =
    useScenarios()
  const {
    session,
    items,
    player,
    itemsLoading,
    starting,
    error: startError,
    start,
  } = useStartCombat()

  const busy = starting || itemsLoading
  const pageError = error || startError

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center bg-background font-sans">
        <p className="m-0 text-sm text-muted">{t("loading")}</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col bg-background font-sans">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-10">
        <h1 className="m-0 font-sans text-[22px] font-bold uppercase text-foreground">
          {t("title")}
        </h1>

        <label className="flex flex-col gap-2 text-[13px] text-muted">
          {t("scenario")}
          <select
            className="border border-border bg-panel px-3 py-2 text-sm text-foreground"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            disabled={busy || scenarios.length === 0}
          >
            {scenarios.length === 0 && (
              <option value="">{t("pickScenario")}</option>
            )}
            {scenarios.map((scenario) => (
              <option key={scenario.id} value={scenario.id}>
                {scenario.name}
              </option>
            ))}
          </select>
        </label>

        {selected?.description && (
          <p className="m-0 text-[15px] leading-relaxed text-narration">
            {selected.description}
          </p>
        )}

        {selected && (
          <div className="flex flex-col gap-2">
            <h2 className="m-0 font-sans text-sm font-semibold uppercase text-muted">
              {t("enemies")}
            </h2>
            <ul className="m-0 list-none p-0">
              {selected.enemies.map((enemy, index) => (
                <li
                  key={`${enemy.monster}-${index}`}
                  className="mb-1 font-sans text-sm text-foreground"
                >
                  {t("enemy", {
                    monster: enemy.monster,
                    count: enemy.count,
                    distance: enemy.distance,
                  })}
                </li>
              ))}
            </ul>
          </div>
        )}

        {scenarios.length === 0 && !pageError && (
          <p className="m-0 text-sm text-muted">{t("empty")}</p>
        )}

        <button
          type="button"
          onClick={() => start(selectedId)}
          disabled={!selectedId || busy}
          className="w-fit cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? t("starting") : t("start")}
        </button>

        {pageError && (
          <p className="m-0 font-sans text-sm text-red-400">{pageError}</p>
        )}
      </div>

      {session && !itemsLoading && (
        <CombatModal
          key={session.encounterId}
          items={items}
          playerId={session.playerId}
          campaignId={session.campaignId}
          player={player}
        />
      )}
    </div>
  )
}
