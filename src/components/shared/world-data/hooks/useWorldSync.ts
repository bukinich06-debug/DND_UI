"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { getPlayer } from "@/components/character-panel/api/getPlayer"
import type { IPlayer } from "@/components/character-panel/types"
import { getItems } from "@/components/inventory-modal/api/getItems"
import type { IInventoryItem } from "@/components/shared/types"
import { getCampaign } from "../api/getCampaign"
import { getQuests } from "../api/getQuests"
import { getLocationMonsters } from "../api/getLocationMonsters"
import type {
  ICampaignInfo,
  ILocationMonster,
  IQuest,
  IToastItem,
} from "../types"

export const useWorldSync = (worldEpoch: number) => {
  const tToast = useTranslations("toasts")
  const [player, setPlayer] = useState<IPlayer | null>(null)
  const [items, setItems] = useState<IInventoryItem[]>([])
  const [campaign, setCampaign] = useState<ICampaignInfo | null>(null)
  const [quests, setQuests] = useState<IQuest[]>([])
  const [monsters, setMonsters] = useState<ILocationMonster[]>([])
  const [initialLoading, setInitialLoading] = useState(true)
  const [toasts, setToasts] = useState<IToastItem[]>([])

  const initializedRef = useRef(false)
  const prevItemsRef = useRef<Map<string, number>>(new Map())
  const prevQuestsRef = useRef<Map<string, IQuest["status"]>>(new Map())

  const pushToasts = useCallback((next: IToastItem[]) => {
    if (next.length === 0) return
    setToasts((prev) => [...prev, ...next].slice(-5))
    for (const toast of next) {
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== toast.id))
      }, 4500)
    }
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    Promise.allSettled([
      getPlayer({ signal }),
      getItems({ signal }),
      getCampaign({ signal }),
      getQuests({ signal }),
      getLocationMonsters({ signal }),
    ])
      .then(([playerRes, itemsRes, campaignRes, questsRes, monstersRes]) => {
        if (signal.aborted) return

        if (playerRes.status === "fulfilled") setPlayer(playerRes.value)
        if (campaignRes.status === "fulfilled") setCampaign(campaignRes.value)
        if (monstersRes.status === "fulfilled")
          setMonsters(monstersRes.value.monsters)

        const newToasts: IToastItem[] = []

        if (itemsRes.status === "fulfilled") {
          const nextItems = itemsRes.value
          setItems(nextItems)

          const nextMap = new Map<string, number>()
          for (const item of nextItems) {
            nextMap.set(item.name, (nextMap.get(item.name) ?? 0) + item.qty)
          }

          if (initializedRef.current) {
            for (const [name, qty] of nextMap) {
              const prevQty = prevItemsRef.current.get(name) ?? 0
              if (qty > prevQty) {
                newToasts.push({
                  id: crypto.randomUUID(),
                  kind: "item",
                  text: tToast("itemReceived", { name }),
                })
              }
            }
          }
          prevItemsRef.current = nextMap
        }

        if (questsRes.status === "fulfilled") {
          const nextQuests = questsRes.value
          setQuests(nextQuests)

          const nextMap = new Map<string, IQuest["status"]>()
          for (const q of nextQuests) nextMap.set(q.id, q.status)

          if (initializedRef.current) {
            for (const q of nextQuests) {
              const prevStatus = prevQuestsRef.current.get(q.id)
              if (!prevStatus && q.status === "active") {
                newToasts.push({
                  id: crypto.randomUUID(),
                  kind: "quest_new",
                  text: tToast("questAdded", { title: q.title }),
                })
              } else if (prevStatus !== "done" && q.status === "done") {
                newToasts.push({
                  id: crypto.randomUUID(),
                  kind: "quest_done",
                  text: tToast("questDone", { title: q.title }),
                })
              }
            }
          }
          prevQuestsRef.current = nextMap
        }

        if (!initializedRef.current) {
          initializedRef.current = true
        } else if (newToasts.length > 0) {
          pushToasts(newToasts)
        }
      })
      .finally(() => {
        if (!signal.aborted) setInitialLoading(false)
      })

    return () => controller.abort()
  }, [worldEpoch, pushToasts, tToast])

  return {
    player,
    items,
    campaign,
    quests,
    monsters,
    initialLoading,
    toasts,
    dismissToast,
  }
}
