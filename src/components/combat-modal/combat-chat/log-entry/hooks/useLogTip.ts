import { useEffect, useRef, useState } from "react"

export const useLogTip = () => {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLSpanElement>(null)
  const hoverRef = useRef(false)
  const [coords, setCoords] = useState({ top: 0, left: 0, above: false })

  useEffect(() => {
    hoverRef.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches
  }, [])

  const place = () => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const above = window.innerHeight - rect.bottom < 160
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - 336)
    setCoords({
      top: above ? rect.top : rect.bottom,
      left,
      above,
    })
  }

  const show = () => {
    place()
    setOpen(true)
  }

  const hide = () => setOpen(false)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (triggerRef.current?.contains(event.target as Node)) return
      hide()
    }
    const onScroll = () => hide()
    document.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("scroll", onScroll, true)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("scroll", onScroll, true)
    }
  }, [open])

  return {
    open,
    triggerRef,
    coords,
    onMouseEnter: () => {
      if (hoverRef.current) show()
    },
    onMouseLeave: () => {
      if (hoverRef.current) hide()
    },
    onClick: () => {
      if (hoverRef.current) return
      if (open) hide()
      else show()
    },
  }
}
