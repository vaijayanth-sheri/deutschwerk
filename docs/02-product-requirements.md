# 02 — Product Requirements

## 1. MVP scope

### Included

- Single-page dashboard with course overview.
- Fixed chapter list and chapter status.
- JSON-driven lesson page.
- Lesson sections: objectives, concept, examples, guided practice, application, speaking challenge, review.
- Exercise types: multiple choice, fill-in-the-blank, sentence ordering, error correction, translation.
- Immediate answer feedback and explanations.
- Retry/reset for exercises.
- Manual chapter completion.
- Course and track progress derived from completion flags.
- Responsive layout suitable for desktop and mobile.
- Browser-local completion persistence.
- Vercel static deployment.

### Explicitly excluded from MVP

- User registration, authentication, accounts or profiles.
- Database, backend, server functions or API.
- AI chat embedded in the app.
- Speech recognition, pronunciation scoring or automated fluency grading.
- Answer history, per-question analytics, learner telemetry.
- Cloud synchronisation across devices.
- Notifications, streaks, social features, leaderboards.
- Payment, subscription or advertising.
- Admin/content-management interface.

## 2. Main user journey

1. User opens dashboard.
2. Dashboard shows course progress, tracks, chapter statuses, and the next incomplete chapter.
3. User opens a chapter.
4. User works through lesson sections in order, with navigation between sections.
5. User submits exercises and receives feedback.
6. User completes speaking tasks using the displayed prompt.
7. User reviews the chapter checklist.
8. User explicitly marks the chapter complete.
9. Dashboard updates immediately and persists the completion flag.

The user may open and revisit any chapter. Do not lock later chapters unless explicitly requested in a future product decision.

## 3. Functional requirements

### FR-01 Dashboard
- Show product name and concise learning orientation.
- Show completed chapter count and total chapter count.
- Show overall progress percentage.
- List chapters in curriculum order.
- Clearly distinguish `not_started` and `completed`.
- Provide a direct action to open each chapter.
- Show track progress calculated from chapter membership.
- Do not display fabricated skill scores or inferred mastery.

### FR-02 Lesson renderer
- Load lesson content from structured local JSON.
- Render headings, explanatory text, examples, tables, callouts, and exercises.
- Display chapter title, level, estimated duration, track and objectives.
- Preserve the authored section order.
- Handle missing or malformed content gracefully.

### FR-03 Exercise engine
- Support the exercise types in `04-content-contract.md`.
- Show feedback only after submission.
- Explain the relevant rule, not just “wrong”.
- Allow retry without persisting answers.
- Do not mark a whole chapter complete automatically based on a quiz score.
- Do not assume one exact string is the only correct German translation.

### FR-04 Speaking tasks
- Display prompt, scenario, preparation guidance, time guidance, and success criteria.
- Offer a copyable ChatGPT conversation prompt where provided.
- Allow a simple learner self-assessment checklist in the current session.
- Do not claim to record, transcribe, or evaluate audio unless that capability is separately implemented and documented.

### FR-05 Completion
- Completion is an explicit user action.
- Persist only chapter IDs marked complete.
- Allow the user to unmark completion or reset all completion data.
- Completion state must survive refreshes in the same browser.
- No answer text, score, timestamp, session history, or profile data may be persisted.

### FR-06 Progress
- Overall progress = completed chapters / published chapters × 100.
- Track progress = completed chapters in track / published chapters in track × 100.
- If a track has no published chapters, do not divide by zero; omit or show “Not available”.
- A chapter's completion is a learner-controlled milestone, not proof of mastery.

## 4. Non-functional requirements

- Static site; no runtime backend.
- No third-party analytics or tracking.
- No paid dependencies or API requirements.
- Fast initial load and minimal bundle size.
- Accessible semantic HTML, keyboard navigation, visible focus states, and sufficient contrast.
- Responsive design.
- Clear error handling for unavailable or invalid chapter data.
- Content must be maintainable by editing JSON and curriculum metadata.
- All learner progress is local to the browser and is not synchronised.

## 5. UX direction

Minimal and functional:
- Simple top bar or compact sidebar.
- Dashboard first, chapter list visible.
- Lesson content in a readable central column.
- Progress indicators should be quiet and informative.
- Avoid decorative dashboards, excessive cards, gradients, animations, and gamification clutter.
- Use clear status labels and direct controls.
