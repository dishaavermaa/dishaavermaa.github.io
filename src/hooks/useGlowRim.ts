import { useEffect, type RefObject } from 'react'

/**
 * Tracks the pointer over an element and writes --mx/--my CSS variables,
 * which the `.glow-rim` gradient reads. Hover-capable devices only.
 */
export function useGlowRim(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!window.matchMedia('(hover: hover)').matches) return

    let raf = 0
    let x = 0
    let y = 0
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x = e.clientX - r.left
      y = e.clientY - r.top
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0
          el.style.setProperty('--mx', x + 'px')
          el.style.setProperty('--my', y + 'px')
        })
      }
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      el.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ref])
}
