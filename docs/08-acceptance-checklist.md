# 08 — Acceptance Checklist

The MVP is not complete until the following are verified.

## Application foundation
- [ ] App starts locally using documented commands.
- [ ] TypeScript typecheck passes.
- [ ] Production build succeeds.
- [ ] Dashboard and chapter routes work.
- [ ] Unknown chapter route displays a useful not-found state.
- [ ] Direct refresh on a chapter URL works on Vercel.

## Dashboard
- [ ] Chapter list is generated from curriculum metadata.
- [ ] Chapters appear in fixed curriculum order.
- [ ] Overall progress is calculated correctly.
- [ ] Track progress is calculated only for tracks with published chapters.
- [ ] Completed and not-started states are clear.
- [ ] User can open and revisit any chapter.

## Lesson content
- [ ] Chapter 01 is loaded from JSON, not hardcoded into UI.
- [ ] Objectives and all lesson sections render.
- [ ] Examples and translations are readable.
- [ ] Malformed content does not crash the entire application.
- [ ] Adding a new valid chapter requires no chapter-specific component changes.

## Exercises
- [ ] Multiple choice validates correct option IDs.
- [ ] Fill-in-the-blank accepts configured alternatives.
- [ ] Sentence ordering supports stable token IDs.
- [ ] Error correction shows correction and explanation.
- [ ] Translation supports accepted alternatives.
- [ ] Unmatched translation is described cautiously, not automatically labelled definitively wrong.
- [ ] Feedback appears after submission.
- [ ] Retry works.
- [ ] Answers are cleared on page reload and are not persisted.

## Speaking
- [ ] Speaking prompt and instructions render.
- [ ] Time guidance and success criteria render.
- [ ] Self-assessment works during the current session.
- [ ] Optional ChatGPT prompt can be copied.
- [ ] App does not claim to assess audio or pronunciation automatically.

## Persistence and privacy
- [ ] Only completed chapter IDs are stored.
- [ ] No answer, score, timestamp, notes or session history is stored.
- [ ] Completion survives refresh in the same browser.
- [ ] Unmark completion works.
- [ ] Reset requires confirmation and clears the app's completion key.
- [ ] Invalid localStorage data is handled safely.
- [ ] No analytics or tracking requests are present.
- [ ] UI explains that progress is browser-local and does not sync across devices.

## UX and accessibility
- [ ] Responsive on desktop and mobile.
- [ ] All controls are keyboard accessible.
- [ ] Focus states are visible.
- [ ] Buttons have clear labels.
- [ ] Colour is not the only indicator of status.
- [ ] Text has readable contrast and line length.
- [ ] Interface remains minimal and functional.

## Deployment
- [ ] GitHub repository contains source and documentation.
- [ ] Vercel build succeeds.
- [ ] Production URL works.
- [ ] Chapter route refresh works.
- [ ] README contains local setup and deployment instructions.
