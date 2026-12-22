# Coding Agent Kickoff Prompt

You are taking over implementation of DeutschWerk. First inspect the repository and read all project documentation in `docs/`. Do not start by generating a visually elaborate dashboard.

Your first deliverable is a working MVP foundation:
1. React + TypeScript + Vite project.
2. Minimal responsive dashboard driven by `src-content/curriculum.json`.
3. Chapter route and JSON-driven lesson renderer.
4. Chapter 01 fully rendered from `src-content/chapters/chapter-01-satzbau.json`.
5. Exercise engine for the five specified types.
6. Completion-only localStorage persistence.
7. Tests for progress calculations, storage, and exercise validators.
8. README setup instructions and a successful production build.

Non-negotiable: no backend, database, authentication, AI API, analytics, trackers, answer history, scores, timestamps, or user profile. Persist only completed chapter IDs. Do not hardcode lesson copy into React components. Do not claim automated speech evaluation.

Work incrementally. Before making architectural changes, explain the reason and record material decisions in `docs/DECISIONS.md`. At the end, report implemented features, tests run, known limitations, and the exact local commands to run the app.
