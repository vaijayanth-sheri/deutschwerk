# 07 — Coding Agent Handoff

You are the implementation engineer for DeutschWerk. Treat the other project documents as the product and technical source of truth.

## 1. Mission

Build a minimal, reliable, static React application for a single learner to practise German through structured, speaking-first chapters.

Do not reinterpret the product as a commercial language-learning platform. Do not add features that are not required.

## 2. Read before coding

Read these documents in order:
1. `docs/01-product-brief.md`
2. `docs/02-product-requirements.md`
3. `docs/03-technical-architecture.md`
4. `docs/04-content-contract.md`
5. `docs/05-curriculum-plan.md`
6. `docs/06-chapter-authoring-guide.md`
7. `docs/08-acceptance-checklist.md`

The initial lesson content is in `src-content/chapters/chapter-01-satzbau.json`.

## 3. Non-negotiable constraints

- React + TypeScript + Vite.
- Static frontend only.
- No backend or database.
- No authentication.
- No external AI API.
- No analytics, tracking, telemetry or remote logging.
- Persist only completed chapter IDs in localStorage.
- Do not persist answers, scores, timestamps, notes, session history or last-opened chapter.
- Chapter content must be data-driven.
- Adding a chapter must not require chapter-specific UI code.
- Fixed curriculum order.
- Speaking-first learning design.
- Approximately 40 minutes per chapter.
- Minimal UI; do not overdesign.

## 4. Implementation sequence

Work in small, testable milestones.

### Milestone 1 — Project foundation
- Initialise Vite React TypeScript.
- Configure styling and icons.
- Add routing.
- Add basic layout and responsive navigation.
- Add curriculum data types and loader.

### Milestone 2 — Dashboard
- Render course summary and chapter list.
- Calculate overall and track progress from curriculum data.
- Show not-started/completed states.
- Add clear continue/open chapter actions.

### Milestone 3 — Lesson renderer
- Load Chapter 01 JSON.
- Render all supported content blocks.
- Render section navigation and objectives.
- Handle unknown or malformed chapter content.

### Milestone 4 — Exercise engine
- Implement each exercise type from the content contract.
- Keep answers in memory only.
- Provide explanatory feedback and retry.
- Ensure translation answers are not unfairly treated as categorically wrong when unmatched.

### Milestone 5 — Completion persistence
- Persist only completion IDs.
- Add manual mark-complete and unmark-complete.
- Add reset with confirmation.
- Test refresh persistence and malformed storage recovery.

### Milestone 6 — QA and deployment
- Run typecheck, lint and build.
- Test all interactions.
- Test responsive layout and keyboard access.
- Configure Vercel deployment and SPA routing if needed.
- Document local development and deployment.

## 5. Engineering practices

- Use strict TypeScript where practical.
- Keep UI components small and reusable.
- Separate content types, validation logic, progress logic and presentation.
- Avoid `any` unless there is a documented reason.
- Do not hardcode chapter content inside components.
- Do not duplicate progress calculations.
- Do not store derived progress values; calculate them.
- Use stable IDs for chapters, sections, exercises and sentence tokens.
- Add tests for progress calculation, storage behaviour and exercise validation.
- Keep dependencies minimal.
- Provide clear empty, loading and error states even though content is local.

## 6. Decision handling

If a requirement is ambiguous:
1. Prefer the simpler implementation that preserves the stated product constraints.
2. Do not add a backend or paid service to solve a frontend problem.
3. Do not invent product requirements.
4. Record material technical decisions in `docs/DECISIONS.md`.
5. Ask the project owner only when the decision materially affects product behaviour, privacy, or architecture.

## 7. Definition of success

A learner can open the static site, select Chapter 01, learn the lesson, complete exercises with feedback, perform the speaking challenge, mark the chapter complete, refresh the page, and see that completion retained locally.

A developer can add Chapter 02 by adding a JSON file and updating the curriculum index without editing the lesson renderer or exercise components.
