import { Fragment, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useResume } from './ResumeModal'
import { useProfile } from './ProfileModal'

const SECTIONS = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

const NAV_LINE = 0.42 // section crossing ~42% of the viewport is "active"

export function Nav() {
  const { openResume } = useResume()
  const { openProfile } = useProfile()
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  // scrolled state + active-section tracking (home only; case-study pages have no [data-section])
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      setScrolled(window.scrollY > 24)
      const line = window.innerHeight * NAV_LINE
      const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section]'))
      let pick = ''
      for (const el of sections) {
        const r = el.getBoundingClientRect()
        if (r.top <= line && r.bottom > line) pick = el.getAttribute('data-section') || ''
      }
      setActive(pick)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    measure()
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  // body scroll lock + Esc while the mobile menu is open; close it above the breakpoint
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const mq = window.matchMedia('(min-width: 761px)')
    const onMq = () => mq.matches && setOpen(false)
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => {
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onMq)
    }
  }, [open])

  const resume = (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    openResume()
  }

  return (
    <header
      className="nav"
      ref={navRef}
      data-open={open ? 'true' : 'false'}
      data-scrolled={scrolled ? 'true' : 'false'}
    >
      <span className="nav__aurora" aria-hidden="true" />
      <div className="nav__row">
        <Link className="nav__brand" to="/" aria-label="Disha Verma — home">
          Disha Verma<span>.</span>
        </Link>
        <nav className="nav__links" aria-label="Primary">
          {SECTIONS.map((s) => (
            <Fragment key={s.id}>
              <Link
                to={`/#${s.id}`}
                data-nav={s.id}
                aria-current={active === s.id ? 'true' : undefined}
              >
                {s.label}
              </Link>
              {s.id === 'about' && (
                <button className="nav__profile" type="button" onClick={openProfile}>
                  Profile
                </button>
              )}
            </Fragment>
          ))}
          <span className="nav__divider" aria-hidden="true" />
          <a className="nav__resume" href="#" onClick={resume}>
            Résumé <span aria-hidden="true">↗</span>
          </a>
        </nav>
        <button
          className="nav__toggle"
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="navMenu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav__burger" aria-hidden="true" />
        </button>
      </div>
      <nav className="nav__menu" id="navMenu" aria-label="Mobile">
        {SECTIONS.map((s) => (
          <Fragment key={s.id}>
            <Link
              to={`/#${s.id}`}
              aria-current={active === s.id ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              {s.label}
            </Link>
            {s.id === 'about' && (
              <button
                className="nav__menu-profile"
                type="button"
                onClick={() => {
                  setOpen(false)
                  openProfile()
                }}
              >
                Profile
              </button>
            )}
          </Fragment>
        ))}
        <a className="nav__menu-resume" href="#" onClick={resume}>
          Résumé <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </header>
  )
}
