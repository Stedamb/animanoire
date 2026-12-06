@AGENTS.md

# CLAUDE.md

`AGENTS.md` (imported above) is the full reference. This file is only what it does not say.

## Working agreements

- **Keep `AGENTS.md` current.** A change to a system updates its section in the same
  commit, in the same "why this is load-bearing" voice.
- Work on a branch and open a PR; the Vercel preview is where changes get checked.
  Merge to `main` only when asked.
- Commits are Conventional Commits in plain prose, e.g.
  `fix: loader stays on screen after navigating to home in-app`.
- Timings and other tuning values are named constants (or CSS custom properties) at
  the top of their file, so each one can be adjusted on its own.
- The owner runs the dev server and checks the result in the browser. After a change,
  run `npm run build --workspace=astro-app` (0 `astro check` errors) and say what to
  look at in the preview.
- The owner writes in Italian; answer in Italian. Code, comments and docs are in English.

## Before touching a `<script>`

Read "Client-side navigation" in `AGENTS.md`. Two bugs in a row came from assuming a
component script re-runs after navigation; in Astro 7 it does not.
