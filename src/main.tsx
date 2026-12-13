import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/site.css'
import './styles/scroll-blob.css'
import './styles/profile.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

// Remove the splash once the app has mounted and web fonts are ready, so the
// hero is already typeset when it's revealed (no blank screen, no font flash).
function hideSplash() {
  const s = document.getElementById('splash')
  if (!s || s.classList.contains('is-hidden')) return
  s.classList.add('is-hidden')
  setTimeout(() => s.remove(), 600)
}
const ready =
  'fonts' in document ? (document as Document).fonts.ready : Promise.resolve()
ready.then(() => requestAnimationFrame(() => setTimeout(hideSplash, 120)))
// safety net in case fonts never resolve
setTimeout(hideSplash, 4000)
