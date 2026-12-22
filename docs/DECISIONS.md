# Architecture Decision Records

## ADR-001 — Static single-user application

**Decision:** Use a static React application with no backend or database.

**Reason:** The product has one user, fixed content, and no need for server-side processing.

**Consequence:** Content changes are deployed through GitHub/Vercel. No cloud sync.

## ADR-002 — localStorage stores completion only

**Decision:** Persist only completed chapter IDs.

**Reason:** The user explicitly does not want answer history or personal profiles.

**Consequence:** Exercise answers and self-assessment are session-only. Progress is browser-specific.

## ADR-003 — AI is external to the application

**Decision:** Do not integrate an AI API into the dashboard.

**Reason:** Avoid API costs and unnecessary complexity. ChatGPT is used separately for open-ended conversation and feedback.

**Consequence:** The app provides structured prompts and deterministic grading only.

## ADR-004 — Fixed curriculum

**Decision:** Keep the chapter order stable and do not adapt difficulty automatically.

**Reason:** The learner selected a fixed A2–B1 progression.

**Consequence:** Learner performance may guide optional repetition, but it does not reorder or rewrite the curriculum automatically.

## ADR-005 — Frontend foundation choices (Milestone 1)

**Decision:**
- Place the Vite + React + TypeScript application directly in `DeutschWerk/` and move `src-content/` to `src/content/` so static JSON files are bundled via Vite's `import.meta.glob`.
- Use Tailwind CSS v4 (`@tailwindcss/vite`) and `lucide-react` for minimal styling and icons.
- Use `react-router-dom` (`BrowserRouter`) with a `vercel.json` SPA rewrite (`/(.*) -> /index.html`) so direct refreshes on `/chapter/:chapterId` work on Vercel.
- Use `vitest` for unit testing progress calculations, storage behavior, and exercise validators.

**Reason:** Keeps the stack minimal, strictly typed, and aligned with `docs/03-technical-architecture.md` and `docs/09-deployment-and-maintenance.md`.

**Consequence:** Adding a new chapter requires only dropping a JSON file in `src/content/chapters/` and updating `src/content/curriculum.json`.

## ADR-006 — Exercise validation and sentence-order presentation (MVP)

**Decision:**
- Keep exercise validators as pure functions in `src/lib/validation.ts`, separate from React UI components.
- Normalise text conservatively: trim leading/trailing whitespace and collapse repeated internal spaces, without stripping umlauts (`ä`, `ö`, `ü`), `ß`, or punctuation.
- For `translation` exercises, return an explicit `unmatched` status ("Not matched to the model answers") rather than labelling unmatched learner translations categorically wrong.
- For `sentence_order` exercises, deterministically scramble initial token buttons by exercise ID so tokens do not appear in the solved order while still validating strictly by stable token IDs.

**Reason:** Preserves German grammatical accuracy, avoids unfair grading on open translations, and keeps exercise validation deterministic and unit-testable.

**Consequence:** Exercise authors only need to supply structured JSON; UI state stays strictly in memory and resets on page reload.

## ADR-007 — Stepped page-by-page chapter navigation and chapter-only sidebar

**Decision:**
- Render one lesson section (sub-chapter) per page inside `/chapter/:chapterId` with Previous / Next pagination and a slim step progress bar, rather than stacking all sections in a single long vertical scroll.
- Provide a persistent left sidebar on desktop (`lg+`) and a slide-over navigation drawer on mobile/tablet ONLY inside chapter routes (keeping the main dashboard clean without a sidebar).
- Default the Practice section to a stepped one-by-one exercise view with an optional "Show all" toggle while keeping exercise components mounted so session-only answers are preserved while stepping.

**Reason:** Reduces scroll fatigue on long lessons, keeps each concept and exercise set visually focused, and provides responsive, thumb-friendly navigation on mobile devices without persisting any non-completion state.

**Consequence:** Active section index and exercise view mode live in React state only and reset on page reload, preserving ADR-002.
