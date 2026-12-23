import { notFound } from "next/navigation"
import { DevInventory } from "@/components/dev-inventory"

const DevInventoryPage = () => {
  if (process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS !== "true") notFound()
  return <DevInventory />
}

export default DevInventoryPage
