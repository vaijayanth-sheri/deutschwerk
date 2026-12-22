# DeutschWerk

A private, single-user German practice platform focused on turning passive A2–B1 knowledge into confident spoken German.

## Product principles

- Speaking-first, with grammar taught as a tool for communication.
- Fixed curriculum sequence; chapters are never dynamically reordered.
- Approximately 40 minutes per practice session.
- Minimal, accessible interface; functionality and lesson quality take priority over decoration.
- Static deployment: React + TypeScript + Vite, hosted on Vercel.
- No backend, account system, database, paid API, analytics, or user profile.
- Persist only chapter-completion flags in browser `localStorage` (`deutschwerk.progress.v1`).
- Chapter content is version-controlled in GitHub as structured JSON (`src/content/`).
- Deterministic exercises are graded in the browser. Open-ended speaking is self-assessed or evaluated separately with ChatGPT; the app does not record or automatically grade speech.

## Local development

Prerequisites: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Available scripts:

| Command | Purpose |
|---|---|
| `npm run dev` | Start local Vite dev server |
| `npm run typecheck` | Run strict TypeScript typecheck (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the codebase |
| `npm test` | Run Vitest unit tests (content loader, progress, validators) |
| `npm run build` | Typecheck and build production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Adding a new chapter

1. Author the chapter JSON following `docs/04-content-contract.md` and `docs/06-chapter-authoring-guide.md`.
2. Save it in `src/content/chapters/` (for example, `chapter-02-akkusativ-dativ.json`).
3. Set `"published": true` for that chapter in `src/content/curriculum.json`.
4. Run `npm run typecheck`, `npm test`, and `npm run build` to verify before committing.

No React component changes are required to add a new chapter.

## Deployment (Vercel)

- Import the repository into Vercel with the **Vite** framework preset.
- Build command: `npm run build`
- Output directory: `dist`
- No environment variables are required.
- `vercel.json` includes an SPA rewrite (`/(.*) -> /index.html`) so direct refreshes on `/chapter/:chapterId` resolve cleanly.

## Documentation map

| File | Purpose |
|---|---|
| `docs/01-product-brief.md` | Product purpose, user, scope and non-goals |
| `docs/02-product-requirements.md` | Functional and non-functional requirements |
| `docs/03-technical-architecture.md` | Architecture, stack, routing and persistence |
| `docs/04-content-contract.md` | JSON schema and exercise types |
| `docs/05-curriculum-plan.md` | Initial 15-chapter curriculum |
| `docs/06-chapter-authoring-guide.md` | Rules for creating high-quality lessons |
| `docs/07-agent-handoff.md` | Instructions and working rules for the coding agent |
| `docs/08-acceptance-checklist.md` | Definition of done and test checklist |
| `docs/09-deployment-and-maintenance.md` | GitHub/Vercel workflow and maintenance |
| `docs/DECISIONS.md` | Architecture decision records |
| `src/content/chapters/chapter-01-satzbau.json` | Initial structured lesson content |
| `src/content/curriculum.json` | Course index and chapter metadata |
