"use client"

import { useTranslations } from "next-intl"
import { InventoryModal } from "@/components/inventory-modal"
import { ShopModal } from "@/components/shop-modal"
import { PurseProvider } from "@/components/shared/purse"
import { useScenarios } from "../hooks/useScenarios"
import { useStartShop } from "../hooks/useStartShop"

export const DevShop = () => {
  const t = useTranslations("devShop")
  const { scenarios, selected, selectedId, setSelectedId, loading, error } =
    useScenarios()
  const {
    session,
    modal,
    starting,
    error: startError,
    applyPreset,
    openCurrentShop,
    openInventory,
    close,
  } = useStartShop()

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
            disabled={starting || scenarios.length === 0}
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
          <div className="flex flex-col gap-1 text-sm text-foreground">
            <p className="m-0">
              {t("itemsCount", { count: selected.itemsCount ?? 0 })}
            </p>
            <p className="m-0">
              {t("coinsCp", { coinsCp: selected.coinsCp })}
            </p>
          </div>
        )}

        {scenarios.length === 0 && !pageError && (
          <p className="m-0 text-sm text-muted">{t("empty")}</p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => applyPreset(selectedId)}
            disabled={!selectedId || starting}
            className="w-fit cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
          >
            {starting ? t("starting") : t("applyPreset")}
          </button>
          <button
            type="button"
            onClick={openCurrentShop}
            disabled={starting || !session}
            className="w-fit cursor-pointer border border-border-light bg-panel-alt px-4 py-2 font-sans text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("openCurrent")}
          </button>
          <button
            type="button"
            onClick={openInventory}
            disabled={starting || !session}
            className="w-fit cursor-pointer border border-border-light bg-panel-alt px-4 py-2 font-sans text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("openInventory")}
          </button>
        </div>

        {pageError && (
          <p className="m-0 font-sans text-sm text-red-400">{pageError}</p>
        )}
      </div>

      {session && modal === "shop" && (
        <PurseProvider
          key={`shop:${session.campaignId}:${session.playerId}`}
          playerId={session.playerId}
          campaignId={session.campaignId}
        >
          <ShopModal
            npcId={session.npcId}
            playerId={session.playerId}
            campaignId={session.campaignId}
            onClose={close}
          />
        </PurseProvider>
      )}

      {session && modal === "inventory" && (
        <PurseProvider
          key={`inv:${session.campaignId}:${session.playerId}`}
          playerId={session.playerId}
          campaignId={session.campaignId}
        >
          <InventoryModal playerId={session.playerId} onClose={close} />
        </PurseProvider>
      )}
    </div>
  )
}
