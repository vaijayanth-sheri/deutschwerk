# 09 — Deployment and Maintenance

## 1. Local development

Expected commands (adjust if the selected package manager differs):

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run build
npm run preview
```

The agent must ensure these scripts exist and document any differences.

## 2. GitHub

- Keep application code, documentation, curriculum metadata and chapter JSON in one repository.
- Use descriptive commits.
- Keep lesson changes reviewable as data changes.
- Avoid committing build output, local environment files or secrets.
- No secrets should be required for the MVP.

Suggested commit messages:
- `feat: add dashboard and curriculum navigation`
- `feat: add JSON-driven lesson renderer`
- `feat: implement exercise validation`
- `content: add chapter 02 dativ and akkusativ`
- `fix: accept valid translation alternatives`

## 3. Vercel

- Import the GitHub repository into Vercel.
- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- No environment variables should be needed.
- If using history-based client routing, add an SPA rewrite to serve `index.html` for app routes.

Example `vercel.json` for a Vite SPA:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

Only add this if required by the chosen router and verify it does not interfere with static assets.

## 4. Daily chapter publishing workflow

1. Draft a chapter using `docs/06-chapter-authoring-guide.md`.
2. Check grammar, idiomatic usage and answer keys.
3. Validate JSON against the content contract.
4. Add the chapter JSON under the chapter content directory.
5. Update curriculum metadata and publish flag.
6. Run typecheck, tests and production build.
7. Review the rendered chapter locally.
8. Commit and push.
9. Confirm Vercel deployment succeeds.

## 5. Content versioning

- Keep a stable chapter ID when editing a chapter.
- Do not rename chapter IDs after learners have marked them complete unless a migration is deliberately implemented.
- New chapters should be added to the curriculum index in the intended fixed sequence.
- Do not silently change a chapter's ID to reset its completion status.
- Keep the content schema version explicit.

## 6. Backups and device behaviour

Completion state is local to the browser and is not backed up or synchronised. Clearing browser storage or switching devices may reset progress. This is intentional for the MVP and should be stated clearly in the interface.
