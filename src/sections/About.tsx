import { Reveal } from '../components/Reveal'
import { PORTRAIT } from '../data/site'

const RAIL = [
  { k: 'Foundation', v: 'Robotics · Automation' },
  { k: 'Current focus', v: 'Applied AI · Computer Vision · Product Engineering' },
  { k: 'Beyond engineering', v: 'Leadership · Writing · Community' },
]

const CERTS = [
  { code: 'AZ-900', name: 'Azure Fundamentals', tier: 'Fundamentals' },
  { code: 'AZ-204', name: 'Azure Developer Associate', tier: 'Associate' },
  { code: 'AZ-305', name: 'Azure Solutions Architect', tier: 'Architect' },
] as const

function CertBadge({ id }: { id: string }) {
  const grad = `certg-${id}`
  return (
    <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F78888" />
          <stop offset="1" stopColor="#5DA2D5" />
        </linearGradient>
      </defs>
      <path d="M18 30 L14.5 45 L21 40.5 L24 46 L27 40.5 L33.5 45 L30 30 Z" fill={`url(#${grad})`} />
      <circle cx="24" cy="19" r="14" fill="var(--color-surface)" stroke={`url(#${grad})`} strokeWidth="2.5" />
      <circle cx="24" cy="19" r="9.5" fill="none" stroke={`url(#${grad})`} strokeWidth="1" opacity="0.45" />
      <path d="M19 19.2 l3.4 3.4 L30 15" fill="none" stroke={`url(#${grad})`} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function About() {
  return (
    <section className="section env-ivory about" id="about" data-section="about">
      <div className="wrap">
        <Reveal className="sec-head about__head">
          <span className="sec-label">About</span>
          <h2 className="sec-title">
            I build intelligent systems with curiosity, rigour and care.
          </h2>
        </Reveal>
        <div className="about__grid">
          <figure className="about__portrait reveal is-in">
            <img
              src={PORTRAIT}
              alt="Illustration of Disha Verma waving"
              width={480}
              height={600}
              loading="lazy"
              decoding="async"
            />
          </figure>
          <Reveal className="about__lead">
            <p>
              My background in automation and robotics taught me to look beyond isolated models—to
              consider feedback, failure modes, real-world constraints and the people using the
              system.
            </p>
            <p>
              Today, my work spans applied AI, computer vision and product engineering. I'm
              particularly interested in turning promising technical ideas into dependable products
              through thoughtful interfaces, measurable behaviour and clear boundaries.
            </p>
          </Reveal>
        </div>
        <Reveal as="dl" className="about__rail">
          {RAIL.map((r) => (
            <div className="about__rail-item" key={r.k}>
              <dt className="about__rail-k">{r.k}</dt>
              <dd className="about__rail-v">{r.v}</dd>
            </div>
          ))}
        </Reveal>
        <Reveal className="certs">
          <div className="certs__head">
            <span className="sec-label">Certifications</span>
            <span className="certs__meta">Microsoft Azure · 3 earned</span>
          </div>
          <div className="certs__grid">
            {CERTS.map((c) => (
              <article className="cert" key={c.code}>
                <span className="cert__badge">
                  <CertBadge id={c.code} />
                </span>
                <span className="cert__body">
                  <span className="cert__code">{c.code}</span>
                  <span className="cert__name">{c.name}</span>
                </span>
                <span className="cert__tier">{c.tier}</span>
              </article>
            ))}
          </div>
          <p className="certs__note">
            AZ-305 exam completed; the full Architect Expert also requires AZ-104.
          </p>
        </Reveal>

        <Reveal className="about__cred">
          <div>
            <h3>Education</h3>
            <p className="big">B.Tech, Automation &amp; Robotics</p>
            <p>Guru Gobind Singh Indraprastha University</p>
            <p className="sub" style={{ marginTop: 6 }}>
              Dec 2021 — Jul 2025 · CGPA 8.49/10 · First Division
            </p>
          </div>
          <div>
            <h3>Leadership &amp; Foundation</h3>
            <p>Unit Head, National Service Scheme · President, Literary Club</p>
            <p className="sub" style={{ marginTop: 8 }}>
              Probability &amp; statistics · linear algebra · convex optimization · data structures ·
              databases · embedded systems · IoT
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
