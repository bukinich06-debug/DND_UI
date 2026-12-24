import { useTranslations } from "next-intl"
import { ActionBtn } from "@/components/shared/action-btn"
import { formatCoinsCp } from "@/components/shared/format-coins"
import { IconX } from "@/components/shared/icon"
import type { ICartLine, IShopItem } from "../../types"

interface IShopCartProps {
  cart: ICartLine[]
  items: IShopItem[]
  playerCoinsCp: number
  buying: boolean
  buyError: string | null
  cooldown: boolean
  onRemove: (itemId: string) => void
  onClear: () => void
  onBuyAll: () => void
}

interface ICartRow {
  item: IShopItem
  quantity: number
  lineCostCp: number
}

export const ShopCart = ({
  cart,
  items,
  playerCoinsCp,
  buying,
  buyError,
  cooldown,
  onRemove,
  onClear,
  onBuyAll,
}: IShopCartProps) => {
  const t = useTranslations("shop")
  const tCoins = useTranslations("coins")
  const priceLabels = {
    gp: tCoins("gp"),
    sp: tCoins("sp"),
    cp: tCoins("cp"),
    free: t("free"),
  }

  const rows: ICartRow[] = cart
    .map((line) => {
      const item = items.find((entry) => entry.id === line.itemId)
      if (!item) return null
      return {
        item,
        quantity: line.quantity,
        lineCostCp: item.priceCp * line.quantity,
      }
    })
    .filter((row): row is ICartRow => row != null)

  const totalCostCp = rows.reduce((sum, row) => sum + row.lineCostCp, 0)
  const canAfford = totalCostCp <= playerCoinsCp
  const empty = rows.length === 0

  return (
    <div className="flex shrink-0 flex-col border-t border-border bg-panel-alt">
      <div className="flex items-center justify-between gap-3 px-5 py-2">
        <div className="font-sans text-xs uppercase tracking-widest text-muted">
          {t("cart")}
          {!empty && (
            <span className="ml-2 font-mono normal-case tracking-normal text-foreground-dim">
              {t("cartCount", { count: rows.length })}
            </span>
          )}
        </div>
        {!empty && (
          <button
            type="button"
            onClick={onClear}
            disabled={buying}
            className="cursor-pointer border-none bg-transparent p-0 font-sans text-xs text-muted underline-offset-2 hover:text-foreground hover:underline disabled:cursor-not-allowed disabled:opacity-50"
          >
            {t("clearCart")}
          </button>
        )}
      </div>

      {empty ? (
        <p className="m-0 px-5 pb-3 font-sans text-xs text-muted italic">
          {t("cartEmpty")}
        </p>
      ) : (
        <div className="scrollable max-h-[88px] overflow-y-auto px-5">
          {rows.map((row) => (
            <div
              key={row.item.id}
              className="flex items-center gap-2 border-b border-border py-1.5 last:border-b-0"
            >
              <div className="min-w-0 flex-1 truncate font-sans text-sm text-foreground">
                {row.item.name}
                {row.quantity > 1 && (
                  <span className="ml-1.5 font-mono text-xs text-muted">
                    ×{row.quantity}
                  </span>
                )}
              </div>
              <span className="shrink-0 font-mono text-xs text-foreground-dim">
                {formatCoinsCp(row.lineCostCp, priceLabels)}
              </span>
              <button
                type="button"
                onClick={() => onRemove(row.item.id)}
                disabled={buying}
                aria-label={t("removeFromCart")}
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center border border-border bg-transparent text-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                <IconX />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-muted">
            {t("cartTotal")}
          </div>
          <div
            className={`font-mono text-sm ${empty ? "text-muted" : canAfford ? "text-foreground" : "text-combat"}`}
          >
            {formatCoinsCp(totalCostCp, priceLabels)}
          </div>
          {buyError && (
            <p className="m-0 mt-1 font-sans text-xs text-combat">{buyError}</p>
          )}
        </div>
        <ActionBtn
          label={t("buyAll")}
          primary
          disabled={empty || buying || cooldown || !canAfford}
          onClick={onBuyAll}
        />
      </div>
    </div>
  )
}
