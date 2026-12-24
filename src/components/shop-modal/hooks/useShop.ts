"use client"

import { useEffect, useState } from "react"
import type { ITurnReply } from "@/components/shared/types"
import { useRefreshPurse } from "@/components/shared/purse"
import type { BuySuccess, ICartLine, IShopData, IShopItem } from "../types"
import { getShop } from "../api/getShop"
import { buyItem } from "../api/buyItem"
import { postPurchaseNarration } from "../api/postPurchaseNarration"

interface IUseShopResult {
  shop: IShopData | null
  loading: boolean
  error: string | null
  buying: boolean
  buyError: string | null
  buySuccess: BuySuccess | null
  cooldown: boolean
  cart: ICartLine[]
  addToCart: (item: IShopItem, quantity: number) => void
  removeFromCart: (itemId: string) => void
  clearCart: () => void
  buyCart: () => Promise<void>
}

interface IUseShopParams {
  npcId: string
  playerId?: string
  campaignId?: string
  onPurchaseSuccess?: (replies: ITurnReply[]) => Promise<void>
  onPurchaseAwaitingChange?: (awaiting: boolean) => void
}

const pruneCart = (cart: ICartLine[], items: IShopItem[]): ICartLine[] => {
  const byId = new Map(items.map((item) => [item.id, item]))
  return cart
    .map((line) => {
      const item = byId.get(line.itemId)
      if (!item) return null
      const quantity = Math.min(line.quantity, item.quantity)
      if (quantity < 1) return null
      return { itemId: line.itemId, quantity }
    })
    .filter((line): line is ICartLine => line != null)
}

export const useShop = ({
  npcId,
  playerId,
  campaignId,
  onPurchaseSuccess,
  onPurchaseAwaitingChange,
}: IUseShopParams): IUseShopResult => {
  const [shop, setShop] = useState<IShopData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [buying, setBuying] = useState(false)
  const [buyError, setBuyError] = useState<string | null>(null)
  const [buySuccess, setBuySuccess] = useState<BuySuccess | null>(null)
  const [cooldown, setCooldown] = useState(false)
  const [cart, setCart] = useState<ICartLine[]>([])
  const refreshPurse = useRefreshPurse()

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    setCart([])

    getShop({ npcId, playerId, signal: controller.signal })
      .then(setShop)
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        setShop(null)
        setError(
          err instanceof Error
            ? err.message
            : "Не удалось получить товары торговца.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [npcId, playerId])

  useEffect(() => {
    if (!shop) return
    setCart((prev) => {
      const next = pruneCart(prev, shop.items)
      if (
        next.length === prev.length &&
        next.every(
          (line, i) =>
            line.itemId === prev[i].itemId &&
            line.quantity === prev[i].quantity,
        )
      )
        return prev
      return next
    })
  }, [shop])

  const reload = async () => {
    if (!shop) return
    setShop(await getShop({ npcId: shop.npcId, playerId }))
  }

  const addToCart = (item: IShopItem, quantity: number) => {
    const nextQty = Math.max(1, Math.min(quantity, item.quantity))
    setCart((prev) => {
      const rest = prev.filter((line) => line.itemId !== item.id)
      return [...rest, { itemId: item.id, quantity: nextQty }]
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((line) => line.itemId !== itemId))
  }

  const clearCart = () => setCart([])

  const buyCart = async () => {
    if (!shop || cart.length === 0) return

    const lines = pruneCart(cart, shop.items)
    if (lines.length === 0) {
      setCart([])
      return
    }

    const totalCostCp = lines.reduce((sum, line) => {
      const item = shop.items.find((entry) => entry.id === line.itemId)
      return sum + (item ? item.priceCp * line.quantity : 0)
    }, 0)

    if (totalCostCp > shop.playerCoinsCp) {
      setBuyError("Недостаточно монет.")
      return
    }

    setBuying(true)
    setBuyError(null)
    setBuySuccess(null)
    try {
      await buyItem({
        npcId: shop.npcId,
        items: lines.map((line) => ({
          itemId: line.itemId,
          quantity: line.quantity,
        })),
        playerId,
      })

      const boughtItems = lines
        .map((line) => {
          const item = shop.items.find((entry) => entry.id === line.itemId)
          if (!item) return null
          return { item, quantity: line.quantity }
        })
        .filter(
          (entry): entry is { item: IShopItem; quantity: number } =>
            entry != null,
        )

      setCart([])
      await reload()
      await refreshPurse()

      if (boughtItems.length === 1)
        setBuySuccess({ kind: "item", itemName: boughtItems[0].item.name })
      else setBuySuccess({ kind: "count", count: boughtItems.length })

      setTimeout(() => setBuySuccess(null), 2000)

      setCooldown(true)
      setTimeout(() => setCooldown(false), 1200)

      if (onPurchaseSuccess && boughtItems.length === 1) {
        const { item, quantity } = boughtItems[0]
        onPurchaseAwaitingChange?.(true)
        postPurchaseNarration({
          npcId: shop.npcId,
          itemName: item.name,
          quantity,
          totalPriceCp: item.priceCp * quantity,
          playerId,
          campaignId,
        })
          .then(onPurchaseSuccess)
          .catch(() => {
            /* Narration failure should not undo the purchase */
          })
          .finally(() => {
            onPurchaseAwaitingChange?.(false)
          })
      }
    } catch (err: unknown) {
      setBuyError(
        err instanceof Error ? err.message : "Не удалось купить предмет.",
      )
    } finally {
      setBuying(false)
    }
  }

  return {
    shop,
    loading,
    error,
    buying,
    buyError,
    buySuccess,
    cooldown,
    cart,
    addToCart,
    removeFromCart,
    clearCart,
    buyCart,
  }
}
