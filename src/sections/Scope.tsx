import { Reveal } from '../components/Reveal'

interface Territory {
  title: string
  desc: string
  tools: string
}

const TERRITORIES: Territory[] = [
  {
    title: 'Applied AI',
    desc: 'Retrieval-augmented generation, LLM evaluation, and vector memory.',
    tools: 'RAG · hybrid retrieval · reranking · vector databases · prompt engineering',
  },
  {
    title: 'Computer Vision',
    desc: 'Image processing, feature extraction, visual recognition, object detection, segmentation, and computer-vision pipelines.',
    tools: 'image processing · feature extraction · detection · segmentation',
  },
  {
    title: 'Agentic Systems',
    desc: 'Agent workflows with planning, tool use, and explicit autonomy boundaries.',
    tools: 'task routing · permissions · audit · human approval',
  },
  {
    title: 'Product Engineering',
    desc: 'APIs, frontend interfaces, and the services behind them.',
    tools: 'Python · TypeScript · FastAPI · React · Node/Express · ASP.NET Core · PostgreSQL · MongoDB · Docker',
  },
]

export function Scope() {
  return (
    <section className="section env-dark" id="scope" data-section="scope">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-label">Technical Range</span>
          <h2 className="sec-title">The technical side of my work.</h2>
        </Reveal>
        <Reveal className="scope" style={{ marginTop: 'clamp(32px,4vw,52px)' }}>
          {TERRITORIES.map((t) => (
            <div className="terr" tabIndex={0} key={t.title}>
              <h3 className="terr__t">{t.title}</h3>
              <p className="terr__d">{t.desc}</p>
              <p className="terr__tools">{t.tools}</p>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
