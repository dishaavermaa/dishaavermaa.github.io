import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import { ResumeProvider } from './components/ResumeModal'
import { ProfileProvider } from './components/ProfileModal'
import { Home } from './pages/Home'
import { CaseStudy } from './pages/CaseStudy'

/** Scrolls to the hash target on navigation, or to the top when there is none. */
function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      // Retry across a few frames so a hard-loaded deep link still lands correctly
      // once fonts/layout settle.
      let tries = 0
      let raf = 0
      const attempt = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView()
        if (++tries < 6) raf = requestAnimationFrame(attempt)
      }
      raf = requestAnimationFrame(attempt)
      return () => cancelAnimationFrame(raf)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  return (
    <ResumeProvider>
      <ProfileProvider>
        <ScrollManager />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Nav />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/work/:slug" element={<CaseStudy />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <Footer />
      </ProfileProvider>
    </ResumeProvider>
  )
}
