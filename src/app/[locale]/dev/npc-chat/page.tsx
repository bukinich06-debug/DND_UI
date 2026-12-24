import { notFound } from "next/navigation"
import { DevNpcChat } from "@/components/dev-npc-chat"

const DevNpcChatPage = () => {
  if (process.env.NEXT_PUBLIC_ENABLE_DEV_TOOLS !== "true") notFound()
  return <DevNpcChat />
}

export default DevNpcChatPage
