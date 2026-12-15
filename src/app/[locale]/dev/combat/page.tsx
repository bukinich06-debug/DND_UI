import { notFound } from "next/navigation"
import { DevCombat } from "@/components/dev-combat"

const DevCombatPage = () => {
  if (process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS !== "true") notFound()
  return <DevCombat />
}

export default DevCombatPage
