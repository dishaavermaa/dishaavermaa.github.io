import { lazy, Suspense, useEffect, useRef } from 'react'
import { ResumeLink } from '../components/ResumeModal'

// three.js is heavy — split it into its own chunk, loaded after first paint.
const ParticleGlobe = lazy(() =>
  import('../components/ParticleGlobe').then((m) => ({ default: m.ParticleGlobe })),
)

export function Hero() {
  const heroRef = useRef<HTMLElement>(null)

  // scroll → scatter + split-reveal progress (drives --p; globe reads scroll itself)
  useEffect(() => {
    const hero = heroRef.current
    if (!hero) return
    let raf = 0
    const measure = () => {
      raf = 0
      let p = window.scrollY / (window.innerHeight || 1)
      p = p < 0 ? 0 : p > 1 ? 1 : p
      hero.style.setProperty('--p', p.toFixed(3))
      hero.classList.toggle('is-open', p >= 0.999)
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

  return (
    <section className="hero env-ivory" id="top" ref={heroRef}>
      <div className="hero__stage">
        <div className="split split--l" aria-hidden="true" />
        <div className="split split--r" aria-hidden="true" />
        <Suspense fallback={<div className="hero__globe" aria-hidden="true" />}>
          <ParticleGlobe />
        </Suspense>
        <div className="hero__center">
          <div className="hero__copy">
            <p className="hero__eyebrow">Disha Verma · AI &amp; Product Engineer</p>
            <h1 className="hero__title">
              I build reliable technology for complex, real-world problems.
            </h1>
            <p className="hero__lede">
              Working across software engineering, automation, computer vision, and applied AI—from
              backend architecture to thoughtful product experiences.
            </p>
            <div className="hero__cta">
              <a className="btn btn-primary" href="#work">
                Explore my work <span className="arw" aria-hidden="true">↗</span>
              </a>
              <ResumeLink className="btn btn-ghost">View résumé</ResumeLink>
            </div>
          </div>
        </div>
        <p className="hero__colophon">
          <span className="hero__colophon-label">Built with</span>
          <span className="hero__colophon-stack">React · TypeScript · three.js</span>
        </p>
      </div>
    </section>
  )
}
