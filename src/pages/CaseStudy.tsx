import { Link, Navigate, useParams } from 'react-router-dom'
import { CodeLine, RichText } from '../components/RichText'
import { caseStudies, type CsBlock } from '../data/caseStudies'
import { useEffect } from 'react'

function Block({ block }: { block: CsBlock }) {
  switch (block.type) {
    case 'p':
      return (
        <p>
          <RichText text={block.text} />
        </p>
      )
    case 'ul':
      return (
        <ul className="cs__ul">
          {block.items.map((it, i) => (
            <li key={i}>
              <RichText text={it} />
            </li>
          ))}
        </ul>
      )
    case 'dl':
      return (
        <div className="cs__dl">
          {block.rows.map(([dt, dd], i) => (
            <div key={i}>
              <dt>{dt}</dt>
              <dd>{dd}</dd>
            </div>
          ))}
        </div>
      )
    case 'code':
      return (
        <div className="cs__code">
          <CodeLine text={block.text} />
        </div>
      )
    case 'note':
      return (
        <p className="cs__note">
          <RichText text={block.text} />
        </p>
      )
  }
}

export function CaseStudy() {
  const { slug = '' } = useParams()
  const cs = caseStudies[slug]

  useEffect(() => {
    if (cs) document.title = `${cs.title} — Disha Verma`
    return () => {
      document.title = 'Disha Verma — AI & Product Engineer'
    }
  }, [cs])

  if (!cs) return <Navigate to="/" replace />

  return (
    <main id="main" className="cs env-ivory">
      <div className="wrap">
        <Link className="cs__back" to="/#work">
          <span className="arw" aria-hidden="true">
            ←
          </span>{' '}
          Selected Work
        </Link>
        <p className="cs__cat">{cs.cat}</p>
        <h1 className="cs__title">{cs.title}</h1>
        <p className="cs__summary">{cs.summary}</p>
        <div className="cs__actions">
          <a className="btn btn-primary" href={cs.repo} target="_blank" rel="noopener">
            Repository <span className="arw" aria-hidden="true">↗</span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>

        <dl className="cs__meta">
          {cs.meta.map(([dt, dd]) => (
            <div key={dt}>
              <dt>{dt}</dt>
              <dd>{dd}</dd>
            </div>
          ))}
        </dl>

        <div className="cs__body">
          {cs.sections.map((sec) => (
            <section className="cs__sec" key={sec.title}>
              <div className="cs__h">
                <h2>{sec.title}</h2>
              </div>
              {sec.blocks.map((block, i) => (
                <Block block={block} key={i} />
              ))}
            </section>
          ))}

          <div className="cs__nav">
            {cs.prev ? (
              <Link className="tlink" to={cs.prev.to}>
                <span className="arw" aria-hidden="true">
                  ←
                </span>{' '}
                {cs.prev.label}
              </Link>
            ) : (
              <Link className="tlink" to="/#work">
                <span className="arw" aria-hidden="true">
                  ←
                </span>{' '}
                All work
              </Link>
            )}
            {cs.next ? (
              <Link className="tlink" to={cs.next.to}>
                {cs.next.label}{' '}
                <span className="arw" aria-hidden="true">
                  →
                </span>
              </Link>
            ) : (
              <Link className="tlink" to="/#work">
                All work{' '}
                <span className="arw" aria-hidden="true">
                  →
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </main>
  )
}
