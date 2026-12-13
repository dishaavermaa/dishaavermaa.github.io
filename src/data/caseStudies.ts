// Case-study content, one entry per /work/* route.
// Inline **bold** markers in `p`, `ul`, and `note` strings are rendered as <strong>.
// In `code` strings, the "→" arrows are highlighted.

export type CsBlock =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'dl'; rows: [string, string][] }
  | { type: 'code'; text: string }
  | { type: 'note'; text: string }

export interface CsSection {
  title: string
  blocks: CsBlock[]
}

export interface CaseStudy {
  slug: string
  cat: string
  title: string
  summary: string
  repo: string
  meta: [string, string][]
  sections: CsSection[]
  prev?: { label: string; to: string }
  next?: { label: string; to: string }
}

export const caseStudies: Record<string, CaseStudy> = {
  'rag-production': {
    slug: 'rag-production',
    cat: '01 · Retrieval',
    title: 'Production RAG Pipeline',
    summary:
      'A retrieval pipeline built to compare strategies against a fixed question set, rather than assuming which one works best.',
    repo: 'https://github.com/dishaavermaa/rag-production',
    meta: [
      ['Role', 'Sole author'],
      ['Type', 'Personal project'],
      ['Core stack', 'Python · FastAPI · Qdrant'],
      ['Evaluation set', '30 questions · 6 document types'],
    ],
    sections: [
      {
        title: 'Summary',
        blocks: [
          {
            type: 'p',
            text:
              'A retrieval-augmented generation pipeline that treats retrieval quality as a measurable variable. It runs dense, sparse (BM25), and hybrid retrieval through the same evaluation harness so the choice of strategy is decided by numbers, not intuition. A cross-encoder reranking stage sits on top, and each stage is instrumented so regressions are visible.',
          },
        ],
      },
      {
        title: 'Motivation',
        blocks: [
          {
            type: 'p',
            text:
              'Most RAG examples pick a single retrieval method and stop there. The interesting question is comparative: for a given corpus, does hybrid retrieval actually beat dense-only, and by how much? I wanted a project where that question could be answered with a repeatable measurement instead of a demo.',
          },
        ],
      },
      {
        title: 'Problem definition',
        blocks: [
          {
            type: 'p',
            text:
              'Given a mixed-format corpus, retrieve the passages most likely to contain the answer to a question, and make it possible to tell whether one retrieval configuration is better than another. Success is defined by hit rate and mean reciprocal rank on a held-out question set — not by whether a single answer looks correct.',
          },
        ],
      },
      {
        title: 'Constraints',
        blocks: [
          {
            type: 'ul',
            items: [
              'Single developer, local hardware — no reliance on a hosted evaluation service.',
              'The evaluation set is small (30 questions), so results indicate direction, not statistical certainty.',
              'Comparisons must be reproducible: the same questions, corpus, and metrics across every run.',
            ],
          },
        ],
      },
      {
        title: 'My role',
        blocks: [
          {
            type: 'p',
            text:
              'Sole author — ingestion, chunking, retrieval, reranking, the evaluation harness, the API surface, and the test suite.',
          },
        ],
      },
      {
        title: 'Architecture',
        blocks: [
          { type: 'code', text: 'Ingest  →  Retrieve  →  Rerank  →  Generate  →  Evaluate' },
          {
            type: 'dl',
            rows: [
              ['Ingest', 'Multi-format parsing and three document-aware chunking strategies.'],
              ['Retrieve', 'Dense vectors and BM25, combined with reciprocal rank fusion.'],
              ['Rerank', 'Cross-encoder reordering of the fused candidate set.'],
              ['Generate', 'Answer grounded in retrieved context.'],
              ['Evaluate', 'Hit rate, MRR, and latency over the fixed question set.'],
            ],
          },
        ],
      },
      {
        title: 'Key engineering decisions',
        blocks: [
          {
            type: 'ul',
            items: [
              '**Reciprocal rank fusion over score blending.** Dense and BM25 scores are not on the same scale; RRF combines rankings without needing to normalise raw scores.',
              '**Reranking as a separate stage.** Fusion decides the candidate set; the cross-encoder decides order. Keeping them separate makes each one testable on its own.',
              '**Document-aware chunking.** Different document types get different chunking, because a single chunk size degrades recall on heterogeneous corpora.',
            ],
          },
        ],
      },
      {
        title: 'Alternatives considered',
        blocks: [
          {
            type: 'ul',
            items: [
              'Dense-only retrieval — simpler, but weaker on exact-term and rare-token queries.',
              'Weighted score blending instead of RRF — rejected because it needs per-corpus tuning to stay stable.',
              'Skipping reranking — faster, but leaves relevant passages lower in the context window.',
            ],
          },
        ],
      },
      {
        title: 'Implementation',
        blocks: [
          {
            type: 'p',
            text:
              'Retrieval runs on Qdrant for dense vectors alongside a BM25 index, exposed through a FastAPI service. The evaluation harness runs the same 30-question set across configurations and records hit rate, MRR, and latency, so a change to chunking or reranking produces a comparable number rather than a subjective impression.',
          },
        ],
      },
      {
        title: 'Evaluation methodology',
        blocks: [
          {
            type: 'p',
            text:
              'A fixed set of 30 questions spanning six document types. Each configuration is scored on hit rate (was a relevant passage retrieved) and MRR (how highly it ranked). The suite is wired into automated tests so the metrics are produced the same way every run.',
          },
        ],
      },
      {
        title: 'Results',
        blocks: [
          {
            type: 'dl',
            rows: [
              ['Dense hit rate', '0.83'],
              ['Hybrid hit rate', '0.90'],
              ['Best MRR', '0.81'],
              ['Automated tests', '58'],
            ],
          },
          {
            type: 'p',
            text:
              'On this evaluation set, hybrid retrieval with reranking improved hit rate from 0.83 to 0.90. These are project evaluation results on a 30-question set, not production measurements.',
          },
        ],
      },
      {
        title: 'What changed along the way',
        blocks: [
          {
            type: 'p',
            text:
              'The chunking strategy moved from one fixed size to per-document-type handling after early runs showed uneven recall across formats. The evaluation harness was added early rather than late, which is what made the dense-versus-hybrid comparison trustworthy instead of anecdotal.',
          },
        ],
      },
      {
        title: 'Limitations',
        blocks: [
          {
            type: 'ul',
            items: [
              '30 questions show direction, not statistical significance.',
              "Results are specific to this corpus; the same margins won't transfer unchanged.",
              'Faithfulness is checked but not exhaustively adversarial.',
            ],
          },
        ],
      },
      {
        title: 'Next steps',
        blocks: [
          {
            type: 'ul',
            items: [
              'Grow the evaluation set and report confidence intervals.',
              'Track latency percentiles per stage alongside quality.',
              'Test additional rerankers on the same fixed set.',
            ],
          },
          {
            type: 'note',
            text:
              'Metric breakdown and per-file test counts should be confirmed against the repository README before this page is published.',
          },
        ],
      },
    ],
    next: { label: 'Next: Personal AI Chief of Staff', to: '/work/personal-ai' },
  },

  'personal-ai': {
    slug: 'personal-ai',
    cat: '02 · Agents',
    title: 'Personal AI Chief of Staff',
    summary:
      'An assistant built around the harder question in agentic AI: when should it act, and when should it ask?',
    repo: 'https://github.com/dishaavermaa/personal-ai',
    meta: [
      ['Role', 'Sole author'],
      ['Type', 'Personal project'],
      ['Interface', 'React dashboard'],
      ['Evaluation', '20 golden scenarios'],
    ],
    sections: [
      {
        title: 'Summary',
        blocks: [
          {
            type: 'p',
            text:
              'A proactive assistant that triages incoming items and decides how much autonomy each one deserves. It runs on a schedule and on events, keeps persistent memory, and enforces explicit boundaries: some tasks it may act on, some it must draft and ask about, and some it must escalate. The design goal is not to act more — it is to never act when it should have asked.',
          },
        ],
      },
      {
        title: 'Motivation',
        blocks: [
          {
            type: 'p',
            text:
              'A capable agent that occasionally takes a wrong autonomous action is worse than a cautious one. The valuable behaviour is calibrated restraint. I wanted to make "when to act" a first-class, testable part of the system rather than an emergent side effect of prompting.',
          },
        ],
      },
      {
        title: 'Problem definition',
        blocks: [
          {
            type: 'p',
            text:
              "For each incoming task, choose one of three routes — act, ask, or escalate — using the model's confidence and the permissions granted for that kind of action. The system is correct when it acts autonomously only on tasks that are genuinely safe to automate, and asks or escalates otherwise.",
          },
        ],
      },
      {
        title: 'Constraints',
        blocks: [
          {
            type: 'ul',
            items: [
              'False autonomy — acting when it should have asked — is the failure that matters most and must be driven toward zero.',
              'Every autonomous action must be explainable after the fact.',
              'Evaluation must be repeatable, so autonomy decisions are tested against fixed scenarios.',
            ],
          },
        ],
      },
      {
        title: 'My role',
        blocks: [
          {
            type: 'p',
            text:
              'Sole author — the agent loop, the memory and permission layers, the confidence and routing logic, the audit trail, the React dashboard, and the evaluation framework.',
          },
        ],
      },
      {
        title: 'Architecture',
        blocks: [
          {
            type: 'code',
            text: 'Incoming task  →  Confidence + permissions  →  Act / Ask / Escalate  →  Audit log',
          },
          {
            type: 'dl',
            rows: [
              ['Agent loop', 'Scheduled and event-triggered execution.'],
              ['Memory', 'Persistent context across runs.'],
              ['Permissions', 'What the agent is allowed to do, per action type.'],
              ['Confidence', 'Score that gates the route.'],
              ['Audit', 'Every decision recorded with its reason.'],
            ],
          },
        ],
      },
      {
        title: 'Autonomy boundaries',
        blocks: [
          {
            type: 'ul',
            items: [
              '**Act** — high confidence, reversible, inside granted permissions. Proceeds and logs why.',
              '**Ask** — consequential or lower confidence. Drafts the action and waits for approval.',
              '**Escalate** — outside scope. Hands off with the full context instead of guessing.',
            ],
          },
        ],
      },
      {
        title: 'Key engineering decisions',
        blocks: [
          {
            type: 'ul',
            items: [
              '**Permissions separate from confidence.** A confident model still cannot act outside what it is permitted to do; both gates must pass.',
              '**Bias toward asking.** When the two signals disagree, the system asks rather than acts — the asymmetry is deliberate.',
              '**Audit by default.** The reason for each route is stored, so behaviour can be reviewed and evaluated, not just observed.',
            ],
          },
        ],
      },
      {
        title: 'Alternatives considered',
        blocks: [
          {
            type: 'ul',
            items: [
              'A single confidence threshold with no permission layer — simpler, but lets a confident model overstep scope.',
              'Fully autonomous action with post-hoc review — rejected because the costly errors happen before review.',
              'Always-ask — safe but not useful; defeats the point of proactivity.',
            ],
          },
        ],
      },
      {
        title: 'Evaluation scenarios',
        blocks: [
          {
            type: 'p',
            text:
              'Autonomy decisions are tested against 20 golden scenarios — fixed situations with a known correct route. The framework measures triage accuracy, how well confidence is calibrated to correctness, and, most importantly, whether the system ever acted autonomously when it should have asked.',
          },
        ],
      },
      {
        title: 'Results',
        blocks: [
          {
            type: 'dl',
            rows: [
              ['Triage accuracy', '93.3%'],
              ['Autonomy calibration', '90%'],
              ['False autonomy', '0%'],
            ],
          },
          {
            type: 'p',
            text:
              'Across the documented scenarios, the system never took an autonomous action it should have deferred. These are project evaluation results on 20 scenarios, not production measurements.',
          },
        ],
      },
      {
        title: 'What changed along the way',
        blocks: [
          {
            type: 'p',
            text:
              'Confidence alone was not enough to prevent overreach, which is why permissions became a separate, mandatory gate. The "ask when in doubt" tie-breaker was added specifically to protect the false-autonomy metric.',
          },
        ],
      },
      {
        title: 'Limitations',
        blocks: [
          {
            type: 'ul',
            items: [
              '20 scenarios cover the intended routes but not every real-world edge case.',
              'Calibration is measured on these scenarios and would need re-checking on a broader distribution.',
              'The assistant is a personal project, not a deployed multi-user system.',
            ],
          },
        ],
      },
      {
        title: 'Next steps',
        blocks: [
          {
            type: 'ul',
            items: [
              'Expand the scenario set and add adversarial cases.',
              'Report calibration curves, not just a single figure.',
              'Tighten the audit view so past decisions are easier to review.',
            ],
          },
          {
            type: 'note',
            text:
              'The dashboard and evaluation screenshots in the repository (docs/screenshots) can be embedded here once confirmed; this page uses text descriptions rather than fabricated images.',
          },
        ],
      },
    ],
    prev: { label: 'Previous: RAG Pipeline', to: '/work/rag-production' },
    next: { label: 'Next: Polaris', to: '/work/polaris' },
  },

  polaris: {
    slug: 'polaris',
    cat: '03 · Backend',
    title: 'Polaris',
    summary: 'A video-platform backend structured around explicit feature and security boundaries.',
    repo: 'https://github.com/dishaavermaa/Polaris',
    meta: [
      ['Role', 'Sole author'],
      ['Type', 'Personal project'],
      ['Structure', 'Modular monolith'],
      ['Data / media', 'MongoDB · Cloudinary'],
    ],
    sections: [
      {
        title: 'Summary',
        blocks: [
          {
            type: 'p',
            text:
              'A backend for a video platform, organised as a modular monolith. Each feature owns its controller, service, repository, and schema, and requests pass through a single security and validation layer before reaching business logic. It ships with authentication, media handling, operational endpoints, and interactive API documentation.',
          },
        ],
      },
      {
        title: 'Motivation',
        blocks: [
          {
            type: 'p',
            text:
              'Microservices add operational cost that a solo project rarely justifies, while an unstructured monolith becomes tangled quickly. The goal was a single deployable with boundaries strict enough that features stay independent and could be split later without rework.',
          },
        ],
      },
      {
        title: 'Problem definition',
        blocks: [
          {
            type: 'p',
            text:
              'Serve authenticated video-platform operations with clear separation between HTTP handling, business rules, and data access; keep sessions secure; and expose enough operational surface (documentation and health checks) to be run and inspected reliably.',
          },
        ],
      },
      {
        title: 'Constraints',
        blocks: [
          {
            type: 'ul',
            items: [
              'One deployable, maintainable by a single developer.',
              'Dependencies point one way — no layer reaches around the one below it.',
              'Authentication and media storage must be replaceable without touching business logic.',
            ],
          },
        ],
      },
      {
        title: 'My role',
        blocks: [
          {
            type: 'p',
            text:
              'Sole author — architecture, authentication, feature modules, media integration, operational endpoints, and API documentation.',
          },
        ],
      },
      {
        title: 'Request lifecycle',
        blocks: [
          {
            type: 'code',
            text: 'Request  →  Security & validation  →  Controller  →  Service  →  Repository  →  MongoDB',
          },
          {
            type: 'dl',
            rows: [
              ['Security', 'Authentication, rate limiting, and security headers.'],
              ['Controller', 'HTTP in, validation, response shaping.'],
              ['Service', 'Business rules; branches to Cloudinary for media.'],
              ['Repository', 'The only layer that talks to MongoDB.'],
            ],
          },
        ],
      },
      {
        title: 'Authentication & sessions',
        blocks: [
          {
            type: 'p',
            text:
              'JWT authentication with session-backed refresh-token rotation: each refresh issues a new token and invalidates the previous one, so a leaked refresh token has a short useful life. Sessions are tracked server-side rather than trusting a long-lived token on its own.',
          },
        ],
      },
      {
        title: 'Key engineering decisions',
        blocks: [
          {
            type: 'ul',
            items: [
              '**Controller / service / repository boundaries.** HTTP concerns never leak into business rules, and only repositories touch the database.',
              '**Refresh-token rotation with server-side sessions.** Chosen over long-lived tokens to limit the blast radius of a leak.',
              '**Media behind an adapter.** Cloudinary sits behind an interface so storage can change without rewriting services.',
            ],
          },
        ],
      },
      {
        title: 'Alternatives considered',
        blocks: [
          {
            type: 'ul',
            items: [
              'Microservices — rejected as unjustified operational overhead for the scope.',
              'Stateless long-lived JWTs — simpler, but harder to revoke and riskier if leaked.',
              'Direct storage-SDK calls inside services — rejected for coupling business logic to a vendor.',
            ],
          },
        ],
      },
      {
        title: 'API design & documentation',
        blocks: [
          {
            type: 'p',
            text:
              'Endpoints are documented with OpenAPI 3.1, so the request and response contracts are inspectable and the surface is interactive rather than described only in prose.',
          },
        ],
      },
      {
        title: 'Operational readiness',
        blocks: [
          {
            type: 'ul',
            items: [
              'Liveness and readiness probes for health checking.',
              'Rate limiting and security headers on the request path.',
              'Structured logging for traceable behaviour.',
            ],
          },
        ],
      },
      {
        title: 'What changed along the way',
        blocks: [
          {
            type: 'p',
            text:
              'Refresh handling moved from plain long-lived tokens to session-backed rotation once revocation became a requirement. Media access was pulled behind an adapter after direct calls started to couple services to the storage provider.',
          },
        ],
      },
      {
        title: 'Limitations',
        blocks: [
          {
            type: 'ul',
            items: [
              'A personal project — not deployed to production traffic.',
              'The modular monolith is structured to split later, but has not been split.',
              'Load and security testing are basic rather than exhaustive.',
            ],
          },
        ],
      },
      {
        title: 'Next steps',
        blocks: [
          {
            type: 'ul',
            items: [
              'Add integration tests around the auth and refresh flow.',
              'Document runbooks alongside the OpenAPI spec.',
              'Benchmark the media path under concurrent uploads.',
            ],
          },
          {
            type: 'note',
            text:
              'Exact endpoint list and configuration details should be confirmed against the repository before this page is published.',
          },
        ],
      },
    ],
    prev: { label: 'Previous: Chief of Staff', to: '/work/personal-ai' },
  },
}

export const caseStudyOrder = ['rag-production', 'personal-ai', 'polaris']
