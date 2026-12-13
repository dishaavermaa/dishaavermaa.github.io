import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { RESUME_HREF } from '../data/site'

interface ResumeCtx {
  openResume: () => void
}

const Ctx = createContext<ResumeCtx>({ openResume: () => {} })

// eslint-disable-next-line react-refresh/only-export-components
export function useResume() {
  return useContext(Ctx)
}

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false) // in the DOM (not [hidden])
  const [visible, setVisible] = useState(false) // .is-open transition state
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<Element | null>(null)
  const timer = useRef<number>(0)

  const openResume = useCallback(() => {
    lastFocus.current = document.activeElement
    window.clearTimeout(timer.current)
    setMounted(true)
    document.body.style.overflow = 'hidden'
    requestAnimationFrame(() => {
      setVisible(true)
      closeRef.current?.focus()
    })
  }, [])

  const closeResume = useCallback(() => {
    setVisible(false)
    document.body.style.overflow = ''
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMounted(false), 360)
    if (lastFocus.current instanceof HTMLElement) lastFocus.current.focus()
  }, [])

  useEffect(() => {
    if (!mounted) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeResume()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [mounted, closeResume])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <Ctx.Provider value={{ openResume }}>
      {children}
      <div
        className={`rmodal ${visible ? 'is-open' : ''}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label="Résumé — Disha Verma"
        hidden={!mounted}
      >
        <div className="rmodal__backdrop" onClick={closeResume} />
        <div className="rmodal__panel">
          <div className="rmodal__bar">
            <span className="rmodal__title">Résumé — Disha Verma</span>
            <div className="rmodal__actions">
              <a className="rmodal__dl" download="Disha-Verma-Resume.pdf" href={RESUME_HREF}>
                Download <span aria-hidden="true">↓</span>
              </a>
              <button
                className="rmodal__close"
                type="button"
                aria-label="Close résumé"
                onClick={closeResume}
                ref={closeRef}
              >
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                  <path
                    d="M5 5l10 10M15 5L5 15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
          <iframe
            className="rmodal__frame"
            title="Résumé PDF preview"
            src={mounted ? RESUME_HREF : 'about:blank'}
          />
        </div>
      </div>
    </Ctx.Provider>
  )
}

/** A résumé link that opens the modal instead of navigating. */
export function ResumeLink({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const { openResume } = useResume()
  return (
    <a
      className={className}
      href={RESUME_HREF}
      onClick={(e) => {
        e.preventDefault()
        openResume()
      }}
    >
      {children}
    </a>
  )
}
