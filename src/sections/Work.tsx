import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { Glow } from '../components/Glow'
import { Reveal } from '../components/Reveal'
import { useInView } from '../hooks/useInView'
import { GITHUB } from '../data/site'

function RagBar({ value, hi }: { value: number; hi?: boolean }) {
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.4 })
  return (
    <div className={`art-rag__row ${hi ? 'art-rag__row--hi' : ''}`.trim()}>
      <span className="art-rag__k">{hi ? 'Hybrid' : 'Dense only'}</span>
      <span className="art-rag__track" ref={ref}>
        <i style={{ '--w': inView ? value.toFixed(3) : '0' } as CSSProperties} />
      </span>
      <span className="art-rag__v">{value.toFixed(2)}</span>
    </div>
  )
}

export function Work() {
  return (
    <section className="work env-black" id="work" data-section="work">
      <div className="wrap">
        <div className="work__intro">
          <Reveal className="sec-head">
            <span className="sec-label">Selected Work</span>
            <h2 className="sec-title">Three systems, three distinct problems.</h2>
          </Reveal>
        </div>

        {/* 01 RAG */}
        <article className="scene" id="rag-scene" data-scene="01">
          <div className="scene__inner">
            <div className="scene__text">
              <div className="scene__meta">
                <span className="scene__cat">Retrieval</span>
              </div>
              <h3 className="scene__title">Production RAG Pipeline</h3>
              <p className="scene__problem">
                Does hybrid retrieval actually beat dense-only for a given corpus — and by how much?
              </p>
              <dl className="scene__dl">
                <div>
                  <dt>Role</dt>
                  <dd>Sole author — ingestion, retrieval, reranking, evaluation.</dd>
                </div>
                <div>
                  <dt>Proof</dt>
                  <dd>Hit rate rose from 0.83 to 0.90 on a 30-question set.</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd className="mono">Python · FastAPI · Qdrant</dd>
                </div>
              </dl>
              <div className="scene__actions">
                <Link className="tlink" to="/work/rag-production">
                  Case study <span className="arw" aria-hidden="true">→</span>
                </Link>
                <a
                  className="tlink"
                  href={`${GITHUB}/rag-production`}
                  target="_blank"
                  rel="noopener"
                >
                  GitHub <span className="arw" aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
            <Reveal className="scene__art">
              <Glow className="display art-rag">
                <RagBar value={0.83} />
                <RagBar value={0.9} hi />
                <p className="art-rag__note">
                  Dense + sparse retrieval, fused and reranked → one ranked result.
                </p>
              </Glow>
            </Reveal>
          </div>
        </article>

        {/* 02 Chief of Staff */}
        <article className="scene" id="cos-scene" data-scene="02">
          <div className="scene__inner">
            <div className="scene__text">
              <div className="scene__meta">
                <span className="scene__cat">Agents</span>
              </div>
              <h3 className="scene__title">Personal AI Chief of Staff</h3>
              <p className="scene__problem">
                The harder question in agentic AI: when should it act, and when should it ask?
              </p>
              <dl className="scene__dl">
                <div>
                  <dt>Role</dt>
                  <dd>Sole author — agent loop, permissions, evaluation.</dd>
                </div>
                <div>
                  <dt>Proof</dt>
                  <dd>0% false-autonomy across the documented scenarios.</dd>
                </div>
                <div>
                  <dt>Control</dt>
                  <dd>A person stays in the loop on anything consequential.</dd>
                </div>
              </dl>
              <div className="scene__actions">
                <Link className="tlink" to="/work/personal-ai">
                  Case study <span className="arw" aria-hidden="true">→</span>
                </Link>
                <a className="tlink" href={`${GITHUB}/personal-ai`} target="_blank" rel="noopener">
                  GitHub <span className="arw" aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
            <Reveal className="scene__art">
              <Glow className="display art-cos">
                <p className="art-cos__in">Incoming task → confidence + permissions</p>
                <div className="art-cos__row">
                  <span className="art-cos__tag">Act</span>
                  <span className="art-cos__d">
                    <b>Confident, in scope.</b> Proceeds and logs the reason.
                  </span>
                </div>
                <div className="art-cos__row">
                  <span className="art-cos__tag">Ask</span>
                  <span className="art-cos__d">
                    <b>Consequential.</b> Drafts, waits for approval.
                  </span>
                </div>
                <div className="art-cos__row">
                  <span className="art-cos__tag">Escalate</span>
                  <span className="art-cos__d">
                    <b>Out of scope.</b> Hands off with context.
                  </span>
                </div>
              </Glow>
            </Reveal>
          </div>
        </article>

        {/* 03 Polaris */}
        <article className="scene" id="polaris-scene" data-scene="03">
          <div className="scene__inner">
            <div className="scene__text">
              <div className="scene__meta">
                <span className="scene__cat">Backend</span>
              </div>
              <h3 className="scene__title">Polaris</h3>
              <p className="scene__problem">
                Keep a video-platform backend independent by feature, and secure by boundary.
              </p>
              <dl className="scene__dl">
                <div>
                  <dt>Role</dt>
                  <dd>Sole author — architecture, auth, media, operations.</dd>
                </div>
                <div>
                  <dt>Proof</dt>
                  <dd>Session-backed refresh-token rotation with documented endpoints.</dd>
                </div>
                <div>
                  <dt>Shape</dt>
                  <dd>Modular monolith — one deployable, strict boundaries.</dd>
                </div>
              </dl>
              <div className="scene__actions">
                <Link className="tlink" to="/work/polaris">
                  Case study <span className="arw" aria-hidden="true">→</span>
                </Link>
                <a className="tlink" href={`${GITHUB}/Polaris`} target="_blank" rel="noopener">
                  GitHub <span className="arw" aria-hidden="true">↗</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </div>
            </div>
            <Reveal className="scene__art">
              <Glow className="display art-polaris">
                <div className="art-polaris__layer art-polaris__layer--key">
                  <span className="art-polaris__name">Security</span>
                  <span className="art-polaris__meta">auth · rate limit · headers</span>
                </div>
                <div className="art-polaris__layer">
                  <span className="art-polaris__name">Controller</span>
                  <span className="art-polaris__meta">validate · respond</span>
                </div>
                <div className="art-polaris__layer">
                  <span className="art-polaris__name">Service</span>
                  <span className="art-polaris__meta">rules · Cloudinary media</span>
                </div>
                <div className="art-polaris__layer">
                  <span className="art-polaris__name">Repository</span>
                  <span className="art-polaris__meta">queries only</span>
                </div>
                <div className="art-polaris__layer">
                  <span className="art-polaris__name">MongoDB</span>
                  <span className="art-polaris__meta">storage</span>
                </div>
              </Glow>
            </Reveal>
          </div>
        </article>

        <Reveal className="morework">
          <p className="morework__label">More work</p>
          <Glow
            as="a"
            className="morework__card"
            href={`${GITHUB}/memory-agent`}
            target="_blank"
            rel="noopener"
          >
            <span className="morework__body">
              <span className="morework__name">Memory Agent</span>
              <span className="morework__desc">
                Cross-session memory — episodic history, semantic fact retrieval, consolidation, and
                a live inspector.
              </span>
            </span>
            <span className="morework__cta">
              Repository <span className="arw" aria-hidden="true">↗</span>
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </Glow>
          <p className="morework__all">
            For more work, visit{' '}
            <a href={GITHUB} target="_blank" rel="noopener">
              github.com/dishaavermaa <span className="arw" aria-hidden="true">↗</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
