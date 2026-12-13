import { useEffect, useRef, useState } from 'react'

type Phase = 'scroll' | 'connect'

const MESSAGES: Record<Phase, string> = {
  scroll: 'Scroll down — there’s more to explore.',
  connect: 'Like what you see? Let’s connect.',
}
const LABELS: Record<Phase, string> = {
  scroll: 'Scroll down for more',
  connect: 'Jump to contact',
}

/**
 * Scroll companion. Stays pinned to the viewport, gently bouncing, until the
 * Contact section is reached. Before the Technical Scope ("four territories")
 * section it nudges the visitor to keep scrolling; from that section onward it
 * switches to an invitation to connect (and its click jumps to Contact).
 * CSS owns all animation; this effect manages state, timers and scroll state.
 */
export function ScrollBlob() {
  const blobRef = useRef<HTMLButtonElement>(null)
  const [phase, setPhase] = useState<Phase>('scroll')
  const phaseRef = useRef<Phase>('scroll')
  phaseRef.current = phase

  useEffect(() => {
    const blob = blobRef.current
    const hero = document.getElementById('top')
    const contact = document.getElementById('contact')
    const scope = document.getElementById('scope')
    if (!blob || !hero) return

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const canHover = window.matchMedia('(hover: hover)')
    const GREET_KEY = 'sblob-greeted'

    let greeted = false
    try {
      greeted = sessionStorage.getItem(GREET_KEY) === '1'
    } catch {
      /* private mode */
    }

    let timers: number[] = []
    let blinkTimer = 0
    let visible = false
    let started = false
    let following = false

    const T = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms)
      timers.push(id)
      return id
    }
    const clearTimers = () => {
      timers.forEach((id) => clearTimeout(id))
      timers = []
    }
    const setPupils = (px: number, py: number) => {
      blob.style.setProperty('--px', px + 'px')
      blob.style.setProperty('--py', py + 'px')
    }
    // show the greeting bubble briefly, then let it dismiss (it returns on hover via CSS)
    const flashMsg = () => {
      blob.classList.add('show-msg')
      T(() => blob.classList.remove('show-msg'), 5000)
    }

    const blinkOnce = () => {
      if (reduce.matches) return
      blob.classList.add('is-blink')
      T(() => blob.classList.remove('is-blink'), 150)
    }
    const scheduleBlink = () => {
      if (reduce.matches) return
      blinkTimer = window.setTimeout(() => {
        if (visible && !document.hidden) blinkOnce()
        scheduleBlink()
      }, 5000 + Math.random() * 3000)
    }
    const stopBlink = () => {
      if (blinkTimer) {
        clearTimeout(blinkTimer)
        blinkTimer = 0
      }
    }

    const markGreeted = () => {
      greeted = true
      try {
        sessionStorage.setItem(GREET_KEY, '1')
      } catch {
        /* ignore */
      }
    }

    const runGreeting = () => {
      blob.classList.add('is-in')
      T(() => {
        blob.classList.add('is-land')
        T(() => {
          blob.classList.remove('is-land')
          blinkOnce()
          T(() => {
            blob.classList.add('is-bounce')
            T(() => {
              blob.classList.remove('is-bounce')
              blob.classList.add('is-idle')
              setPupils(0, 2.6)
              T(() => {
                flashMsg()
                markGreeted()
              }, 240)
            }, 520)
          }, 240)
        }, 450)
      }, 500)
    }

    const quietShow = () => {
      blob.classList.add('is-in', 'is-idle')
      flashMsg()
      setPupils(0, 2.2)
    }

    // ---- visibility: shown everywhere until Contact is reached ----
    const enter = () => {
      if (visible) return
      visible = true
      blob.classList.remove('is-hidden')
      if (reduce.matches) {
        blob.classList.add('is-in')
        flashMsg()
        markGreeted()
        return
      }
      scheduleBlink()
      if (!started) {
        started = true
        if (greeted) quietShow()
        else T(runGreeting, 700)
      } else {
        quietShow()
      }
    }
    const leave = () => {
      if (!visible) return
      visible = false
      blob.classList.add('is-hidden')
      stopBlink()
    }

    // ---- scroll-driven visibility + phase (both scroll-position based) ----
    //   • hidden once Contact is reached (stays hidden through the footer)
    //   • message switches from "scroll" to "connect" once the Technical Scope
    //     ("four territories") section is reached
    let rafPending = false
    const reached = (el: HTMLElement | null, factor: number) =>
      el ? el.getBoundingClientRect().top <= window.innerHeight * factor : false
    const applyScroll = () => {
      rafPending = false
      if (reached(contact, 0.85)) leave()
      else enter()
      setPhase(reached(scope, 0.5) ? 'connect' : 'scroll')
    }
    const onScroll = () => {
      if (!rafPending) {
        rafPending = true
        requestAnimationFrame(applyScroll)
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    applyScroll()

    // ---- pupil follow (desktop hover only) ----
    const onPointerMove = (ev: PointerEvent) => {
      if (reduce.matches || !canHover.matches || !visible) return
      const char = blob.querySelector('.sblob__char')
      if (!char) return
      const r = char.getBoundingClientRect()
      const cx = r.left + r.width / 2
      const cy = r.top + r.height / 2
      const dx = ev.clientX - cx
      const dy = ev.clientY - cy
      const d = Math.hypot(dx, dy) || 1
      const max = 3
      following = true
      setPupils((dx / d) * max, (dy / d) * max)
    }
    const onPointerLeave = () => {
      if (!following) return
      following = false
      setPupils(0, 2.2)
    }
    if (canHover.matches) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('mouseleave', onPointerLeave)
    }

    // ---- click / keyboard: hop, then scroll to the current phase's target ----
    const activate = () => {
      blob.classList.remove('is-idle')
      if (!reduce.matches) {
        void blob.offsetWidth
        blob.classList.add('is-bounce')
        T(() => {
          blob.classList.remove('is-bounce')
          blob.classList.add('is-idle')
        }, 520)
      }
      const behavior = reduce.matches ? 'auto' : 'smooth'
      if (phaseRef.current === 'connect') {
        document.getElementById('contact')?.scrollIntoView({ behavior, block: 'start' })
      } else {
        // keep nudging further down the page
        window.scrollBy({ top: window.innerHeight * 0.9, behavior })
      }
    }
    blob.addEventListener('click', activate)

    return () => {
      clearTimers()
      stopBlink()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener('mouseleave', onPointerLeave)
      blob.removeEventListener('click', activate)
    }
  }, [])

  return (
    <button
      className="sblob"
      ref={blobRef}
      type="button"
      aria-label={LABELS[phase]}
    >
      <span className="sblob__msg" aria-hidden="true">
        <span className="sblob__msg-text">{MESSAGES[phase]}</span>
        <span className="sblob__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="13" height="13">
            <path
              d="M8 3v9M4 8.5 8 12.5l4-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>
      <span className="sblob__char" aria-hidden="true">
        <span className="sblob__glow" />
        <span className="sblob__body">
          <span className="sblob__eyes">
            <span className="sblob__eye">
              <span className="sblob__iris">
                <span className="sblob__pupil" />
                <span className="sblob__catch" />
              </span>
            </span>
            <span className="sblob__eye">
              <span className="sblob__iris">
                <span className="sblob__pupil" />
                <span className="sblob__catch" />
              </span>
            </span>
          </span>
          <span className="sblob__mouth" />
        </span>
        <span className="sblob__shadow" />
      </span>
    </button>
  )
}
