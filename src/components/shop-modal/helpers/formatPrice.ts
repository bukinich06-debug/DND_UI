import { formatCoinsCp } from "@/components/shared/format-coins"

interface IPriceLabels {
  gp: string
  sp: string
  cp: string
  free: string
}

export const formatPrice = (cp: number, labels: IPriceLabels): string =>
  formatCoinsCp(cp, labels)
