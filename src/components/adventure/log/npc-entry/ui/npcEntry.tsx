import type { INpcReply } from "@/components/shared/types"

interface INpcEntryProps {
  entry: INpcReply
}

const AVATAR_TONES = [
  "bg-[#3a2a24] text-[#e5b89b] border-[#5c4034]",
  "bg-[#25332b] text-[#9ed4b2] border-[#3a5444]",
  "bg-[#2c2a3b] text-[#b9b2e8] border-[#464263]",
  "bg-[#3b3322] text-[#e2c683] border-[#5e5033]",
  "bg-[#223238] text-[#95ccd9] border-[#35515b]",
]

const toneForName = (name: string) => {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}

export const NpcEntry = ({ entry }: INpcEntryProps) => {
  if (!entry.do && !entry.say) return null

  const initial = entry.npcName.trim().charAt(0).toUpperCase() || "?"

  return (
    <div className="entry-fade-in mb-5 flex items-start gap-3 border-l-2 border-gold/60 pl-3.5">
      <span
        className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full border font-serif text-base font-bold ${toneForName(entry.npcName)}`}
      >
        {initial}
      </span>
      <div className="min-w-0 flex-1">
        <div className="mb-1 font-serif text-[16px] font-semibold tracking-wide text-foreground">
          {entry.npcName}
        </div>
        {entry.do && (
          <p className="m-0 font-sans text-[14px] leading-[1.55] text-muted">
            {entry.do}
          </p>
        )}
        {entry.say && (
          <p
            className={`m-0 font-sans text-[15px] leading-[1.6] text-npc italic ${
              entry.do ? "mt-1.5" : ""
            }`}
          >
            &ldquo;{entry.say}&rdquo;
          </p>
        )}
      </div>
    </div>
  )
}
