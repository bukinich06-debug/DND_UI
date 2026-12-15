"use client"

import { createPortal } from "react-dom"
import { useLogTip } from "../hooks/useLogTip"

interface ILogTipProps {
  lines: string[]
  label: string
  children: React.ReactNode
}

export const LogTip = ({ lines, label, children }: ILogTipProps) => {
  const { open, triggerRef, coords, onMouseEnter, onMouseLeave, onClick } = useLogTip()

  if (lines.length === 0) return <>{children}</>

  return (
    <span
      ref={triggerRef}
      className="cursor-help"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
    >
      <span aria-label={label}>{children}</span>
      {open &&
        createPortal(
          <span
            role="tooltip"
            className="fixed z-[80] w-max max-w-[320px] border border-border bg-panel-alt px-3 py-2 font-sans text-xs leading-5 text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.6)]"
            style={{
              top: coords.above ? coords.top - 6 : coords.top + 6,
              left: coords.left,
              transform: coords.above ? "translateY(-100%)" : undefined,
            }}
          >
            {lines.map((line, index) => (
              <span key={`${index}-${line}`} className="block whitespace-pre-wrap">
                {line}
              </span>
            ))}
          </span>,
          document.body,
        )}
    </span>
  )
}
