"use client"

import type { ItemKind } from "@/components/shared/types"
import { useTranslations } from "next-intl"
import { useGrantItem } from "../../hooks/useGrantItem"
import type { ICatalogEntry } from "../../types"

const CUSTOM_KINDS: ItemKind[] = [
  "weapon",
  "armor",
  "shield",
  "tool",
  "gear",
  "consumable",
  "treasure",
  "key",
  "junk",
  "other",
]

interface IGrantPanelProps {
  playerId?: string
  campaignId?: string
  catalog: ICatalogEntry[]
  onGranted: () => void
}

export const GrantPanel = ({
  playerId,
  campaignId,
  catalog,
  onGranted,
}: IGrantPanelProps) => {
  const t = useTranslations("devInventory")
  const grant = useGrantItem({ playerId, campaignId, onGranted })
  const disabled = !playerId || !campaignId || grant.busy

  return (
    <section className="flex flex-col gap-4 border border-border bg-panel p-4">
      <h2 className="m-0 font-sans text-sm font-semibold uppercase text-muted">
        {t("grantTitle")}
      </h2>

      <div className="flex flex-col gap-3">
        <p className="m-0 text-[13px] text-muted">{t("grantCatalogHint")}</p>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("catalogKey")}
          {catalog.length > 0 ? (
            <select
              className="border border-border bg-background px-3 py-2 text-sm text-foreground"
              value={grant.catalogKey}
              onChange={(e) => grant.setCatalogKey(e.target.value)}
              disabled={disabled}
            >
              <option value="">{t("pickCatalogKey")}</option>
              {catalog.map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.name ? `${entry.name} (${entry.key})` : entry.key}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              className="border border-border bg-background px-3 py-2 text-sm text-foreground"
              value={grant.catalogKey}
              onChange={(e) => grant.setCatalogKey(e.target.value)}
              placeholder={t("catalogKeyPlaceholder")}
              disabled={disabled}
            />
          )}
        </label>
        {catalog.length > 0 && (
          <label className="flex flex-col gap-1 text-[13px] text-muted">
            {t("catalogKeyManual")}
            <input
              type="text"
              className="border border-border bg-background px-3 py-2 text-sm text-foreground"
              value={grant.catalogKey}
              onChange={(e) => grant.setCatalogKey(e.target.value)}
              placeholder={t("catalogKeyPlaceholder")}
              disabled={disabled}
            />
          </label>
        )}
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("quantity")}
          <input
            type="number"
            min={1}
            className="w-24 border border-border bg-background px-3 py-2 text-sm text-foreground"
            value={grant.quantity}
            onChange={(e) => grant.setQuantity(e.target.value)}
            disabled={disabled}
          />
        </label>
        <button
          type="button"
          onClick={() => grant.grantFromCatalog()}
          disabled={disabled || !grant.catalogKey.trim()}
          className="w-fit cursor-pointer border border-accent bg-accent px-4 py-2 font-sans text-sm font-semibold text-background disabled:cursor-not-allowed disabled:opacity-50"
        >
          {grant.busy ? t("granting") : t("grant")}
        </button>
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <p className="m-0 text-[13px] text-muted">{t("customHint")}</p>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("customName")}
          <input
            type="text"
            className="border border-border bg-background px-3 py-2 text-sm text-foreground"
            value={grant.customName}
            onChange={(e) => grant.setCustomName(e.target.value)}
            disabled={disabled}
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("customKind")}
          <select
            className="border border-border bg-background px-3 py-2 text-sm text-foreground"
            value={grant.customKind}
            onChange={(e) => grant.setCustomKind(e.target.value as ItemKind)}
            disabled={disabled}
          >
            {CUSTOM_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {kind}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("customDescription")}
          <textarea
            className="min-h-[72px] border border-border bg-background px-3 py-2 text-sm text-foreground"
            value={grant.customDescription}
            onChange={(e) => grant.setCustomDescription(e.target.value)}
            disabled={disabled}
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px] text-muted">
          {t("customWeight")}
          <input
            type="number"
            min={0}
            step="0.1"
            className="w-24 border border-border bg-background px-3 py-2 text-sm text-foreground"
            value={grant.customWeight}
            onChange={(e) => grant.setCustomWeight(e.target.value)}
            disabled={disabled}
          />
        </label>
        <button
          type="button"
          onClick={() => grant.createCustom()}
          disabled={
            disabled ||
            !grant.customName.trim() ||
            !grant.customDescription.trim()
          }
          className="w-fit cursor-pointer border border-border-light bg-panel-alt px-4 py-2 font-sans text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {grant.busy ? t("creating") : t("createCustom")}
        </button>
      </div>

      {grant.error && (
        <p className="m-0 font-sans text-sm text-red-400">{grant.error}</p>
      )}
    </section>
  )
}
