import { useTranslations } from "next-intl"
import { formatCoinsCp } from "@/components/shared/format-coins"
import type { ICartLine, IShopItem } from "../../types"
import { getKindLabel } from "../../helpers/getKindLabel"

interface IShopItemListProps {
  items: IShopItem[]
  selected: IShopItem | null
  onSelect: (item: IShopItem) => void
  empty: string
  playerCoinsCp: number
  cart: ICartLine[]
}

export const ShopItemList = ({
  items,
  selected,
  onSelect,
  empty,
  playerCoinsCp,
  cart,
}: IShopItemListProps) => {
  const t = useTranslations("shop")
  const tCoins = useTranslations("coins")
  const priceLabels = {
    gp: tCoins("gp"),
    sp: tCoins("sp"),
    cp: tCoins("cp"),
    free: t("free"),
  }

  return (
    <div className="scrollable min-h-0 flex-1 overflow-y-auto border-r border-border">
      {items.map((item) => {
        const canAfford = item.priceCp <= playerCoinsCp
        const inCart = cart.some((line) => line.itemId === item.id)
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item)}
            className={`flex w-full cursor-pointer items-center gap-3 border-none border-b border-border px-5 py-[11px] text-left transition-colors hover:bg-panel ${
              selected?.id === item.id
                ? "bg-panel-alt hover:bg-panel-alt"
                : "bg-transparent"
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-sans text-sm text-foreground">
                  {item.name}
                </span>
                {item.quantity > 1 && (
                  <span className="font-mono text-xs text-muted">
                    ×{item.quantity}
                  </span>
                )}
                {item.isMagical && (
                  <span className="text-xs text-accent">★</span>
                )}
                {inCart && (
                  <span className="border border-accent/40 px-1.5 py-px text-[10px] uppercase tracking-wide text-accent">
                    {t("inCart")}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="font-sans text-[13px] text-muted">
                  {getKindLabel(t, item.kind)}
                </span>
                <span className="text-border-light">·</span>
                <span
                  className={`font-mono text-[13px] ${canAfford ? "text-foreground-dim" : "text-combat"}`}
                >
                  {formatCoinsCp(item.priceCp, priceLabels)}
                </span>
              </div>
            </div>
          </button>
        )
      })}
      {items.length === 0 && (
        <div className="px-5 py-8 text-center font-sans text-sm text-muted italic">
          {empty}
        </div>
      )}
    </div>
  )
}
