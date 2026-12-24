import { useEffect, useState } from "react"
import type { CategoryFilter, IInventoryItem } from "@/components/shared/types"

const matchesFilter = (
  item: IInventoryItem,
  category: CategoryFilter,
  search: string,
) => {
  const matchCat = category === "all" || item.category === category
  const matchSearch = item.name.toLowerCase().includes(search.toLowerCase())
  return matchCat && matchSearch
}

export const useInventoryFilter = (items: IInventoryItem[]) => {
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState<CategoryFilter>("all")
  const [selected, setSelected] = useState<IInventoryItem | null>(null)

  useEffect(() => {
    setSelected((prev) => {
      if (prev) {
        const next = items.find((item) => item.id === prev.id)
        if (next && matchesFilter(next, category, search)) return next
        return null
      }
      return items.find((item) => matchesFilter(item, category, search)) ?? null
    })
  }, [items, search, category])

  const filtered = items.filter((item) => matchesFilter(item, category, search))
  const totalWeight = items.reduce((sum, i) => sum + i.weight * i.qty, 0)

  return {
    search,
    setSearch,
    category,
    setCategory,
    selected,
    setSelected,
    filtered,
    totalWeight,
  }
}
