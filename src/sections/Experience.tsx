import { Reveal } from '../components/Reveal'

interface Job {
  date: string
  company: string
  role: string
  scope: string
  points: string[]
  more?: string
}

const JOBS: Job[] = [
  {
    date: 'Aug 2025 — Present',
    company: 'Knight Learning Solutions',
    role: 'Developer',
    scope: 'Product work on an enterprise agentic-AI workflow automation platform.',
    points: [
      'Built React and TypeScript modules for workflow visualization, approvals, activity, and agent monitoring.',
      'Worked with FastAPI and PostgreSQL services managing workflow, approval, and trace state.',
    ],
    more: "Day to day I move between product research, frontend work, and backend/API integration. A good part of the role is translating how the platform's agent workflows, approval gates, traceability, and governance fit together into clear, buildable product stories.",
  },
  {
    date: 'Feb 2025 — Aug 2025',
    company: 'MetLife Global Capability Center',
    role: 'IT Automation Intern',
    scope: 'Built an asset-management system covering assignment, tracking, return, and availability.',
    points: [
      'Designed asset assignment, tracking, and return workflows end to end.',
      'Built backend validation enforcing lifecycle rules and preventing duplicate active assignments.',
    ],
    more: 'I built it end to end — an Angular frontend over an ASP.NET Core (.NET 8) backend with Entity Framework Core and SQL Server. REST APIs connected the two, and I kept the business rules in the backend so asset availability always stayed accurate and nothing could be checked out twice.',
  },
  {
    date: 'Aug 2023 — Oct 2023',
    company: 'HCLTech',
    role: 'Intern',
    scope: 'Worked with industrial IoT data for manufacturing monitoring.',
    points: [
      'Collected machine-level operational data from the shop floor.',
      'Analyzed equipment behaviour to identify anomalies and support efficiency analysis.',
    ],
    more: 'This was my first real exposure to industrial data — pulling machine-level readings from IIoT systems on the shop floor and learning to read equipment behaviour closely enough to notice when something was drifting out of the ordinary.',
  },
]

export function Experience() {
  return (
    <section className="section env-ivory" id="experience" data-section="experience">
      <div className="wrap">
        <Reveal className="sec-head">
          <span className="sec-label">Experience</span>
          <h2 className="sec-title">
            Agentic products, enterprise applications, and industrial data.
          </h2>
        </Reveal>
        <div style={{ marginTop: 'clamp(28px,4vw,44px)' }}>
          {JOBS.map((job) => (
            <Reveal className="xp" key={job.company}>
              <p className="xp__date">{job.date}</p>
              <div>
                <h3 className="xp__co">{job.company}</h3>
                <p className="xp__role">{job.role}</p>
                <p className="xp__scope">{job.scope}</p>
                <ul className="xp__points">
                  {job.points.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
                {job.more && (
                  <details className="xp__more">
                    <summary>More</summary>
                    <p>{job.more}</p>
                  </details>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
