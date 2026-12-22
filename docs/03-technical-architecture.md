# 03 — Technical Architecture

## 1. Stack

- React
- TypeScript
- Vite
- Tailwind CSS (or a small CSS module system if the agent has a strong reason; choose one and stay consistent)
- Lucide React for icons
- Vercel static hosting
- GitHub for source and lesson content

Do not introduce a global state library, UI component framework, database, backend, serverless functions, or AI SDK for the MVP.

## 2. High-level architecture

```text
Browser
  |
  +-- React application
  |     |
  |     +-- Dashboard
  |     +-- Curriculum / chapter navigation
  |     +-- JSON lesson renderer
  |     +-- Exercise components
  |     +-- Speaking challenge components
  |     +-- Progress calculation
  |
  +-- Static lesson JSON bundled with application
  |
  +-- localStorage
        |
        +-- completed chapter IDs only
```

GitHub is the source of truth for application code and lesson content. Vercel builds and serves the static application.

## 3. Suggested source structure

The coding agent may adjust filenames while preserving separation of concerns.

```text
deutschwerk/
├── public/
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   └── routes.tsx
│   ├── components/
│   │   ├── AppLayout.tsx
│   │   ├── ProgressBar.tsx
│   │   ├── ChapterCard.tsx
│   │   ├── LessonSection.tsx
│   │   ├── ExerciseRenderer.tsx
│   │   └── SpeakingTask.tsx
│   ├── pages/
│   │   ├── DashboardPage.tsx
│   │   └── ChapterPage.tsx
│   ├── content/
│   │   ├── curriculum.json
│   │   └── chapters/
│   ├── hooks/
│   │   └── useProgress.ts
│   ├── lib/
│   │   ├── progress.ts
│   │   ├── validation.ts
│   │   └── contentLoader.ts
│   ├── types/
│   │   └── content.ts
│   ├── styles/
│   ├── main.tsx
│   └── vite-env.d.ts
├── docs/
├── index.html
├── package.json
└── README.md
```

## 4. Routing

Use simple client-side routes:
- `/` — dashboard
- `/chapter/:chapterId` — chapter lesson

A lightweight router is acceptable. If using React Router, configure Vercel SPA rewrites so direct refreshes on chapter URLs resolve to `index.html`. An alternative is hash routing if it materially simplifies static hosting.

Unknown chapter IDs must show a useful not-found state and a link back to the dashboard.

## 5. Content loading

- Curriculum metadata and chapter content are local static assets.
- Each chapter is a separate JSON file.
- Curriculum index lists published chapters and their metadata.
- Do not fetch content from an external API.
- Validate content shape at load/build time where practical.
- A malformed chapter must not crash the entire dashboard.

## 6. Progress persistence

Use one namespaced localStorage key, for example:

`deutschwerk.progress.v1`

Suggested stored shape:

```json
{
  "completedChapterIds": ["chapter-01"]
}
```

Rules:
- Persist only IDs of completed chapters.
- Do not persist `lastOpenedChapter`, answers, scores, notes, timestamps, audio, or activity logs.
- Keep current exercise answers in React component state only.
- Handle unavailable or invalid localStorage safely.
- Include a reset action with a confirmation step.
- Version the key or payload so future migrations are possible.
- If the stored payload is malformed, recover safely with an empty completion set.

## 7. Progress calculation

Calculate from the curriculum index, not hardcoded chapter counts.

```ts
overallPercent =
  publishedChapterCount === 0
    ? 0
    : Math.round(completedPublishedChapterCount / publishedChapterCount * 100);
```

Track progress uses the same calculation filtered by `track`.

Ignore stale completion IDs that are not in the published curriculum.

## 8. Exercise validation design

Keep validators separate from UI components.

- Multiple choice: compare selected option ID.
- Fill blank: normalise whitespace and optionally case; compare against `acceptedAnswers`.
- Sentence ordering: compare token sequence or structured token IDs, not brittle display strings.
- Error correction: accept explicitly listed valid corrections; show a model correction and explanation.
- Translation: use accepted alternatives and avoid overclaiming exhaustive coverage.

Do not silently remove meaningful punctuation, umlauts, ß, or grammatical distinctions. Normalisation must be conservative and documented.

## 9. Privacy and security

- No analytics, cookies, trackers, remote logging, or external data collection.
- No secrets or API keys in the frontend.
- No backend endpoints.
- The only persisted user state is the set of completed chapter IDs.
- Explain in the UI that completion is stored in this browser only and does not sync across devices.
