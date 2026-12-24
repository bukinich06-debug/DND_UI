import { useEffect, useState } from "react"
import { useTranslations } from "next-intl"
import { ActionBtn } from "@/components/shared/action-btn"
import { formatCoinsCp } from "@/components/shared/format-coins"
import type { IShopItem } from "../../types"
import { getKindLabel } from "../../helpers/getKindLabel"

interface IShopItemDetailProps {
  item: IShopItem
  cartQty: number
  onAddToCart: (item: IShopItem, quantity: number) => void
  onRemoveFromCart: (itemId: string) => void
}

export const ShopItemDetail = ({
  item,
  cartQty,
  onAddToCart,
  onRemoveFromCart,
}: IShopItemDetailProps) => {
  const t = useTranslations("shop")
  const tCoins = useTranslations("coins")
  const [quantity, setQuantity] = useState(cartQty > 0 ? cartQty : 1)

  useEffect(() => {
    setQuantity(cartQty > 0 ? cartQty : 1)
  }, [item.id, cartQty])

  const priceLabels = {
    gp: tCoins("gp"),
    sp: tCoins("sp"),
    cp: tCoins("cp"),
    free: t("free"),
  }
  const inCart = cartQty > 0
  const atMax = inCart && cartQty >= item.quantity
  const maxQuantity = item.quantity

  return (
    <div className="flex h-full w-[280px] shrink-0 flex-col overflow-hidden">
      <div className="scrollable min-h-0 flex-1 overflow-y-auto p-5">
        <div className="mb-1 flex items-center gap-2">
          {item.isMagical && <span className="text-lg text-accent">★</span>}
          <h3 className="m-0 font-sans text-xl font-bold uppercase text-foreground">
            {item.name}
          </h3>
        </div>
        <div className="mb-3.5 font-sans text-xs text-muted">
          {getKindLabel(t, item.kind)}
          {item.rarity && item.rarity !== "common" && (
            <span className="ml-2 text-accent">{item.rarity}</span>
          )}
          {inCart && (
            <span className="ml-2 border border-accent/40 px-1.5 py-px text-[10px] uppercase tracking-wide text-accent">
              {t("inCart")}
            </span>
          )}
        </div>
        <p className="mb-4 font-sans text-[15px] leading-[1.5] text-foreground-dim italic">
          &ldquo;{item.description}&rdquo;
        </p>
        {item.properties && (
          <div className="mb-4">
            <div className="mb-1.5 text-xs uppercase tracking-widest text-muted">
              {t("properties")}
            </div>
            {item.properties.map((p, idx) => (
              <div
                key={idx}
                className="border-b border-border py-[3px] font-sans text-xs text-foreground-dim"
              >
                {p}
              </div>
            ))}
          </div>
        )}
        <div className="mb-3 flex gap-2">
          {item.weight != null && (
            <div className="flex-1 border border-border bg-panel-alt p-2 text-center">
              <div className="text-[11px] uppercase tracking-widest text-muted">
                {t("weight")}
              </div>
              <div className="font-mono text-sm text-foreground">
                {item.weight} {t("weightUnit")}
              </div>
            </div>
          )}
          <div
            className={`${item.weight != null ? "flex-1" : ""} border border-border bg-panel-alt p-2 ${item.weight != null ? "text-center" : ""}`}
          >
            <div className="text-[11px] uppercase tracking-widest text-muted">
              {t("price")}
            </div>
            <div className="font-mono text-sm text-foreground">
              {formatCoinsCp(item.priceCp, priceLabels)}
            </div>
          </div>
        </div>
        {item.quantity > 1 && (
          <div className="mb-1">
            <label className="mb-1.5 block text-[11px] uppercase tracking-widest text-muted">
              {t("quantity")}
            </label>
            <input
              type="number"
              min={1}
              max={maxQuantity}
              value={quantity}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10)
                if (!isNaN(val) && val >= 1 && val <= maxQuantity)
                  setQuantity(val)
              }}
              className="w-full border border-border bg-panel px-3 py-2 font-mono text-sm text-foreground outline-none"
            />
            <div className="mt-1 text-xs text-muted">
              {t("available")}: {item.quantity}
              {inCart && (
                <>
                  {" "}
                  · {t("inCartQty", { count: cartQty })}
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <div className="shrink-0 border-t border-border p-5">
        {atMax ? (
          <ActionBtn
            label={t("removeFromCart")}
            onClick={() => onRemoveFromCart(item.id)}
          />
        ) : (
          <ActionBtn
            label={
              quantity > 1
                ? `${t("addToCart")} (${quantity}× ${formatCoinsCp(item.priceCp * quantity, priceLabels)})`
                : t("addToCart")
            }
            primary
            disabled={quantity > item.quantity}
            onClick={() => onAddToCart(item, quantity)}
          />
        )}
      </div>
    </div>
  )
}
