import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { RESUME_HREF } from '../data/site'
import { AREAS, EXPERIENCE, PROJECTS, TOOLKIT } from '../data/profile'

interface ProfileCtx {
  openProfile: () => void
}
const Ctx = createContext<ProfileCtx>({ openProfile: () => {} })
// eslint-disable-next-line react-refresh/only-export-components
export function useProfile() {
  return useContext(Ctx)
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const lastFocus = useRef<Element | null>(null)
  const bgRef = useRef<HTMLDivElement>(null)

  const openProfile = useCallback(() => {
    lastFocus.current = document.activeElement
    setOpen(true)
  }, [])
  const close = useCallback(() => setOpen(false), [])

  // hide the rest of the page from AT + focus while the modal is open
  useEffect(() => {
    const bg = bgRef.current
    if (!bg) return
    if (open) {
      bg.setAttribute('inert', '')
      bg.setAttribute('aria-hidden', 'true')
    } else {
      bg.removeAttribute('inert')
      bg.removeAttribute('aria-hidden')
      if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus()
    }
  }, [open])

  return (
    <Ctx.Provider value={{ openProfile }}>
      <div ref={bgRef}>{children}</div>
      <ProfilePanel open={open} onClose={close} />
    </Ctx.Provider>
  )
}

/* ---------- the modal itself ---------- */
function ProfilePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // mount / enter / exit
  useEffect(() => {
    if (open) setMounted(true)
  }, [open])
  useEffect(() => {
    if (mounted && open) {
      const r = requestAnimationFrame(() => setShown(true))
      return () => cancelAnimationFrame(r)
    }
  }, [mounted, open])
  useEffect(() => {
    if (!open && mounted) {
      setShown(false)
      const t = window.setTimeout(() => setMounted(false), 420)
      return () => clearTimeout(t)
    }
  }, [open, mounted])

  // scroll lock + focus + focus-trap + Escape
  useEffect(() => {
    if (!mounted) return
    const panel = panelRef.current
    if (!panel) return
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 60)

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
        return
      }
      if (e.key !== 'Tab') return
      const nodes = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )
      if (!nodes.length) return
      const list = Array.from(nodes).filter((n) => n.offsetParent !== null || n === closeRef.current)
      const first = list[0]
      const last = list[list.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKey)
    }
  }, [mounted, onClose])

  // focus lens + ambient particles (desktop pointer, motion allowed)
  useEffect(() => {
    if (!mounted || !shown) return
    const panel = panelRef.current
    const lens = lensRef.current
    const canvas = canvasRef.current
    if (!panel || !lens || !canvas) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const canHover = window.matchMedia('(hover: hover)').matches
    const ctx = canvas.getContext('2d')

    // ---- particles behind the content ----
    type P = { x: number; y: number; vx: number; vy: number; r: number; coral: boolean }
    let particles: P[] = []
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    const sizeCanvas = () => {
      const r = panel.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(r.width * dpr)
      canvas.height = Math.round(r.height * dpr)
      const count = reduced ? 22 : Math.round(Math.min(46, (r.width * r.height) / 26000))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * r.width,
        y: Math.random() * r.height,
        vx: (Math.random() - 0.5) * 0.12,
        vy: (Math.random() - 0.5) * 0.12,
        r: 0.6 + Math.random() * 1.1,
        coral: Math.random() < 0.16,
      }))
    }
    sizeCanvas()

    // ---- lens state ----
    let targetX = -999
    let targetY = -999
    let curX = -999
    let curY = -999
    let allowed = false
    let lastMove = 0
    let raf = 0
    let visible = true

    // cache revealable rows (panel is fixed & non-scrolling on desktop)
    let rows: { el: HTMLElement; cx: number; cy: number; w: number; h: number }[] = []
    const cacheRows = () => {
      const pr = panel.getBoundingClientRect()
      rows = Array.from(panel.querySelectorAll<HTMLElement>('[data-pg-row]')).map((el) => {
        const r = el.getBoundingClientRect()
        return { el, cx: r.left - pr.left, cy: r.top - pr.top, w: r.width, h: r.height }
      })
    }
    cacheRows()

    const onMove = (e: PointerEvent) => {
      const pr = panel.getBoundingClientRect()
      targetX = e.clientX - pr.left
      targetY = e.clientY - pr.top
      lastMove = performance.now()
      const t = e.target as HTMLElement
      allowed = !t.closest('.pg-actions') && !t.closest('a') && !t.closest('button')
    }
    const onLeave = () => {
      allowed = false
    }
    if (canHover && !reduced) {
      panel.addEventListener('pointermove', onMove, { passive: true })
      panel.addEventListener('pointerleave', onLeave)
    }

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw)
      // lens follow with inertia
      const idle = now - lastMove > 1500
      const wantLens = canHover && !reduced && allowed && !idle
      curX += (targetX - curX) * 0.16
      curY += (targetY - curY) * 0.16
      lens.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`
      lens.style.opacity = wantLens ? '1' : '0'

      // active row = the one under the lens centre (stays revealed while the pointer rests on it,
      // even after the lens visual fades)
      if (canHover && !reduced) {
        let active: HTMLElement | null = null
        if (allowed) {
          for (const r of rows) {
            if (curX >= r.cx && curX <= r.cx + r.w && curY >= r.cy && curY <= r.cy + r.h) {
              active = r.el
              break
            }
          }
        }
        for (const r of rows) r.el.classList.toggle('is-active', r.el === active)
      }

      // particles
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        const w = canvas.width / dpr
        const h = canvas.height / dpr
        for (const p of particles) {
          if (!reduced) {
            p.x += p.vx
            p.y += p.vy
            // gentle bend around the lens
            if (wantLens) {
              const dx = p.x - curX
              const dy = p.y - curY
              const d2 = dx * dx + dy * dy
              const R = 90
              if (d2 < R * R && d2 > 1) {
                const d = Math.sqrt(d2)
                const push = ((R - d) / R) * 0.5
                p.x += (dx / d) * push
                p.y += (dy / d) * push
              }
            }
            if (p.x < -4) p.x = w + 4
            if (p.x > w + 4) p.x = -4
            if (p.y < -4) p.y = h + 4
            if (p.y > h + 4) p.y = -4
          }
          ctx.beginPath()
          ctx.arc(p.x * dpr, p.y * dpr, p.r * dpr, 0, Math.PI * 2)
          ctx.fillStyle = p.coral ? 'rgba(247,136,136,0.55)' : 'rgba(120,150,175,0.42)'
          ctx.fill()
        }
      }
      if (reduced) {
        // one static frame is enough
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    raf = requestAnimationFrame(draw)

    const onResize = () => {
      sizeCanvas()
      cacheRows()
    }
    window.addEventListener('resize', onResize, { passive: true })
    const onVis = () => {
      visible = !document.hidden
      if (!visible && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (visible && !raf && !reduced) {
        raf = requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVis)

    return () => {
      if (raf) cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
      panel.removeEventListener('pointermove', onMove)
      panel.removeEventListener('pointerleave', onLeave)
      rows.forEach((r) => r.el.classList.remove('is-active'))
    }
  }, [mounted, shown])

  if (!mounted) return null

  return (
    <div className={`pg-overlay ${shown ? 'is-shown' : ''}`} onClick={onClose}>
      <div className="pg-backdrop" aria-hidden="true" />
      <div
        className="pg-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pg-title"
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
      >
        <canvas className="pg-particles" ref={canvasRef} aria-hidden="true" />
        <div className="pg-lens" ref={lensRef} aria-hidden="true" />

        <header className="pg-head">
          <div className="pg-head__meta">
            <span className="pg-eyebrow">
              01 <span aria-hidden="true">/</span> Profile
            </span>
            <h2 className="pg-title" id="pg-title">
              At a glance.
            </h2>
          </div>
          <div className="pg-actions">
            <a className="pg-dl" href={RESUME_HREF} download="Disha-Verma-Resume.pdf">
              Download CV <span aria-hidden="true">↗</span>
            </a>
            <button className="pg-close" type="button" onClick={onClose} aria-label="Close profile" ref={closeRef}>
              <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </header>

        <div className="pg-grid">
          <section className="pg-region pg-exp" aria-labelledby="pg-exp-l">
            <h3 className="pg-region__label" id="pg-exp-l">Experience</h3>
            <ul className="pg-list">
              {EXPERIENCE.map((e) => (
                <li className="pg-row" data-pg-row tabIndex={0} key={e.org}>
                  <div className="pg-row__head">
                    <span className="pg-row__title">{e.role}</span>
                    <span className="pg-row__date">{e.dates}</span>
                  </div>
                  <span className="pg-row__org">{e.org}</span>
                  <span className="pg-row__detail">{e.detail}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="pg-region pg-proj" aria-labelledby="pg-proj-l">
            <h3 className="pg-region__label" id="pg-proj-l">Projects</h3>
            <ul className="pg-list">
              {PROJECTS.map((p) => (
                <li className="pg-row pg-row--link" data-pg-row key={p.name}>
                  <Link className="pg-row__anchor" to={p.to} onClick={onClose}>
                    <div className="pg-row__head">
                      <span className="pg-row__title">{p.name}</span>
                      <span className="pg-row__tag">{p.tag}</span>
                    </div>
                    <span className="pg-row__detail">{p.detail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="pg-region pg-areas" aria-labelledby="pg-areas-l">
            <h3 className="pg-region__label" id="pg-areas-l">Technical Areas</h3>
            <ul className="pg-areas__grid">
              {AREAS.map((a) => (
                <li className="pg-row pg-area" data-pg-row tabIndex={0} key={a.name}>
                  <span className="pg-area__name">{a.name}</span>
                  <span className="pg-row__detail">
                    {a.detail}
                    {a.project && (
                      <span className="pg-area__proj">
                        Related project · <em>{a.project}</em>
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="pg-region pg-tools" aria-labelledby="pg-tools-l">
            <h3 className="pg-region__label" id="pg-tools-l">Toolkit</h3>
            <dl className="pg-tools__list">
              {TOOLKIT.map((t) => (
                <div className="pg-tool" key={t.k}>
                  <dt>{t.k}</dt>
                  <dd>{t.v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </div>
  )
}
