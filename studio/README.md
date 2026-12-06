# AnimaNoire Studio

Sanity Studio 6 where the studio edits the website's content: artists, artworks, techniques and merch. The schema is in `src/schemaTypes/`.

## Setup

```bash
cp .env.example .env   # SANITY_STUDIO_PROJECT_ID, SANITY_STUDIO_DATASET, SANITY_STUDIO_STUDIO_HOST
npm run dev            # http://localhost:3333 (or `npm run dev` from the repo root, with the site)
```

## Commands

| Command                      | What it does                      |
| ---------------------------- | --------------------------------- |
| `npm run dev`                | Local Studio                      |
| `npm run build`              | Builds the Studio                 |
| `npm run deploy`             | Publishes it to `*.sanity.studio` |
| `npm run lint`               | ESLint (flat config)              |
| `npm run typecheck`          | `tsc --noEmit`                    |
| `npx sanity schema validate` | Checks the schema                 |

Deploying needs `npx sanity login` once, and runs in your own terminal because the CLI asks which Studio to update. Content edits reach the website at its next Vercel deploy; see the root [README](../README.md) and [AGENTS.md](../AGENTS.md).
