// Content for the "Profile at a glance" modal. Concise summary — not the full résumé.
// (No RWTH / MSc / other institutions; no invented facts.)

export interface Experience {
  role: string
  org: string
  dates: string
  detail: string
}

export interface Project {
  name: string
  tag: string
  detail: string
  to: string
}

export interface Area {
  name: string
  detail: string
  project?: string
}

export interface ToolkitRow {
  k: string
  v: string
}

export const EXPERIENCE: Experience[] = [
  {
    role: 'Developer',
    org: 'Knight Learning Solutions Pvt. Ltd.',
    dates: 'Aug 2025 — Present',
    detail:
      'Contributing to an enterprise agentic workflow platform using React, TypeScript, FastAPI and PostgreSQL.',
  },
  {
    role: 'IT Automation Intern',
    org: 'MetLife Global Capability Center',
    dates: 'Feb 2025 — Aug 2025',
    detail:
      'Built an asset-management system using Angular, ASP.NET Core, Entity Framework Core and SQL Server.',
  },
  {
    role: 'Intern',
    org: 'HCLTech',
    dates: 'Aug 2023 — Oct 2023',
    detail: 'Worked with industrial IoT data for manufacturing monitoring and operational analysis.',
  },
]

export const PROJECTS: Project[] = [
  {
    name: 'Production RAG Pipeline',
    tag: 'Retrieval',
    detail: 'Compared dense, sparse and hybrid retrieval with reranking against a fixed question set.',
    to: '/work/rag-production',
  },
  {
    name: 'Personal AI Chief of Staff',
    tag: 'Agents',
    detail: 'A calibrated autonomy framework — deciding when to act, ask or escalate.',
    to: '/work/personal-ai',
  },
  {
    name: 'Polaris',
    tag: 'Backend',
    detail: 'A modular-monolith video backend with session-backed authentication.',
    to: '/work/polaris',
  },
]

export const AREAS: Area[] = [
  {
    name: 'Applied AI',
    detail: 'Retrieval, evaluation and model behaviour',
    project: 'Production RAG Pipeline',
  },
  { name: 'Computer Vision', detail: 'Image processing, object detection and segmentation' },
  {
    name: 'Agentic Systems',
    detail: 'Tool use, memory and autonomy boundaries',
    project: 'Personal AI Chief of Staff',
  },
  {
    name: 'Product Engineering',
    detail: 'APIs, interfaces, testing and observability',
    project: 'Polaris',
  },
]

export const TOOLKIT: ToolkitRow[] = [
  { k: 'Languages', v: 'Python · JavaScript · TypeScript · SQL · C#' },
  { k: 'AI & Data', v: 'RAG · LangChain · Qdrant · ChromaDB · OpenCV' },
  { k: 'Web & Backend', v: 'React · Angular · FastAPI · ASP.NET Core · Node.js' },
  { k: 'Data & Tools', v: 'PostgreSQL · SQL Server · Docker · Git' },
]
