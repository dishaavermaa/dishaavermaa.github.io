# Disha Verma — Portfolio (React)

**Live:** https://dishaavermaa.github.io

A React + TypeScript port of the "Spatial Editorial Observatory" portfolio, built with
Vite and React Router. This is a componentized rebuild of the original static HTML/CSS/JS
site (`../disha_portfolio`), preserving the design, the Soft Coral / Blue theme, the
interactive particle globe, the scroll choreography, and the scroll companion.

## Stack

- **Vite** + **React 18** + **TypeScript**
- **React Router** (`/`, `/work/:slug`)
- **three.js** for the hero particle sphere (lazy-loaded into its own chunk)
- Plain CSS ported verbatim from the original (`src/styles/`) — no CSS framework

## Scripts

```bash
npm install     # install dependencies
npm run dev     # dev server at http://localhost:5174
npm run build   # typecheck + production build to dist/
npm run preview # preview the production build
```

## Structure

```
src/
  main.tsx              Router + global CSS
  App.tsx               Layout, routes, hash-scroll manager
  components/           Nav, Footer, ResumeModal, ParticleGlobe, ScrollBlob, Glow, Reveal, RichText
  sections/             Hero, Work, Experience, Scope, About, Contact  (home page)
  pages/                Home, CaseStudy  (data-driven from src/data/caseStudies.ts)
  data/                 site facts (links/email) + case-study content
  hooks/                useInView, useGlowRim
  styles/               site.css, scroll-blob.css  (ported from the original)
public/assets/          portrait, résumé PDF, favicons
```

## Notes on the port

- The three case studies are data-driven: content lives in `src/data/caseStudies.ts`
  and renders through a single `CaseStudy` page component.
- The résumé opens in an in-app modal (context-driven) from every "Résumé" link.
- The globe uses the npm `three` package (r160) rather than the CDN r128 UMD build;
  `THREE.ColorManagement` is disabled so the palette matches the original exactly.
- Cursor-glow rims, scroll-reveals, and the hero split choreography are reproduced with
  small hooks (`useGlowRim`, `useInView`) and effects instead of the original vanilla JS.

## Still needs verification (carried over from the original)

- Résumé PDF, email, LinkedIn, and GitHub links.
- Case-study figures should be confirmed against the repositories before publishing.
- AZ-305 is labelled "exam completed", not the full Architect Expert certification.
