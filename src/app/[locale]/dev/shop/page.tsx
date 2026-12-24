import { notFound } from "next/navigation"
import { DevShop } from "@/components/dev-shop"

const DevShopPage = () => {
  if (process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS !== "true") notFound()
  return <DevShop />
}

export default DevShopPage
