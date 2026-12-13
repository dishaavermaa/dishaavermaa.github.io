import { useEffect, useRef, useState } from 'react'
import { Glow } from '../components/Glow'
import { Reveal } from '../components/Reveal'
import { useResume } from '../components/ResumeModal'
import { EMAIL, GITHUB, LINKEDIN, RESUME_HREF } from '../data/site'

export function Contact() {
  const [copied, setCopied] = useState(false)
  const [status, setStatus] = useState('')
  const revert = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(revert.current), [])

  const copy = async () => {
    const done = () => {
      setCopied(true)
      setStatus('Copied')
      window.clearTimeout(revert.current)
      revert.current = window.setTimeout(() => {
        setCopied(false)
        setStatus('')
      }, 2200)
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(EMAIL)
        done()
      } else {
        throw new Error('no clipboard')
      }
    } catch {
      try {
        const ta = document.createElement('textarea')
        ta.value = EMAIL
        ta.style.position = 'absolute'
        ta.style.left = '-9999px'
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
        done()
      } catch {
        setStatus('Press ⌘/Ctrl+C')
      }
    }
  }

  return (
    <section className="contact env-dark" id="contact" data-section="contact">
      <Reveal className="wrap contact__inner">
        <div className="contact__head">
          <span className="sec-label">Contact</span>
          <p className="contact__avail">Open to new roles</p>
        </div>
        <h2 className="contact__title">
          Let's build something
          <br />
          worth explaining.
        </h2>
        <p className="contact__lede">
          Open to AI engineering, applied AI, data, and product-engineering roles. Email is the
          quickest way to reach me — I usually reply within a day.
        </p>

        <Glow className="contact__email">
          <span className="contact__email-label">Email</span>
          <a className="contact__addr" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <button
            className={`contact__copy ${copied ? 'is-copied' : ''}`.trim()}
            type="button"
            aria-label={copied ? 'Email address copied' : 'Copy email address'}
            onClick={copy}
          >
            <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" className="ico-copy">
              <rect
                x="7"
                y="7"
                width="9"
                height="9"
                rx="1.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M13 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" className="ico-check">
              <path
                d="M4 10.5l4 4 8-9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <span className="contact__status" role="status" aria-live="polite">
            {status}
          </span>
        </Glow>

        <div className="contact__channels">
          <Glow as="a" className="chan" href={LINKEDIN} target="_blank" rel="noopener">
            <span className="chan__label">LinkedIn</span>
            <span className="chan__value">disha-verma</span>
            <span className="chan__arw" aria-hidden="true">
              ↗
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </Glow>
          <Glow as="a" className="chan" href={GITHUB} target="_blank" rel="noopener">
            <span className="chan__label">GitHub</span>
            <span className="chan__value">dishaavermaa</span>
            <span className="chan__arw" aria-hidden="true">
              ↗
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </Glow>
          <ResumeChannel />
        </div>
      </Reveal>
    </section>
  )
}

function ResumeChannel() {
  const { openResume } = useResume()
  return (
    <Glow
      as="a"
      className="chan"
      href={RESUME_HREF}
      onClick={(e: React.MouseEvent) => {
        e.preventDefault()
        openResume()
      }}
    >
      <span className="chan__label">Résumé</span>
      <span className="chan__value">PDF</span>
      <span className="chan__arw" aria-hidden="true">
        ↓
      </span>
    </Glow>
  )
}
