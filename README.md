# AnimaNoire

Website for AnimaNoire, a tattoo studio in Rimini, Italy: artists, gallery, merch and bookings, with content managed by the studio through Sanity.

**Live:** [anima-noire.vercel.app](https://anima-noire.vercel.app)

## Features

- Artist pages with individual portfolios, generated from the CMS at build time
- Gallery with carousels (Embla), a lightbox and scroll-reveal effects
- An intro loader that draws the logo, shown once per browser session
- Google reviews and a contact page for bookings
- Sanity Studio, so the studio can edit artists, works and copy without touching code

## Tech stack

| Area      | Tooling                                     |
| --------- | ------------------------------------------- |
| Framework | Astro 7 (static output), React 19 islands   |
| CMS       | Sanity Studio 6, GROQ, Portable Text        |
| Styling   | Tailwind CSS 4 (Vite plugin), shadcn/ui     |
| Motion    | Motion (React islands), Embla Carousel, CSS |

## Repository layout

An npm workspace with two apps:

```text
astro-app/   # The public website (Astro)
studio/      # Sanity Studio used by the studio to manage content
```

How each part works, and what not to undo, is in [AGENTS.md](AGENTS.md).

## Getting started

Requires Node.js 22.23.4 or later (Astro 7's minimum).

```bash
npm install
cp astro-app/.env.example astro-app/.env   # Sanity project ID and dataset
cp studio/.env.example studio/.env
npm run dev                                 # runs the website and the Studio together
```

| App     | URL                     |
| ------- | ----------------------- |
| Website | <http://localhost:4321> |
| Studio  | <http://localhost:3333> |

### Environment variables

| App       | Name                                                | Purpose                      |
| --------- | --------------------------------------------------- | ---------------------------- |
| astro-app | `PUBLIC_SANITY_STUDIO_PROJECT_ID`                   | Sanity project ID            |
| astro-app | `PUBLIC_SANITY_STUDIO_DATASET`                      | Sanity dataset               |
| studio    | `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` | Same project, for the Studio |
| studio    | `SANITY_STUDIO_STUDIO_HOST`                         | Hostname for `sanity deploy` |

### Checks

```bash
npm run build --workspace=astro-app    # astro check (types) + build
npm run lint --workspace=studio
npm run typecheck --workspace=studio
```

## Deployment

**Website.** Vercel, with **Root Directory** set to `astro-app`. Every push to `main` deploys to production and every PR gets a preview. The site is static and reads Sanity at build time, so a content change in the Studio appears on the site after the next deploy.

**Studio.** Deployed to Sanity's hosting from your machine (the CLI asks questions, so run it in your own terminal). Log in once with `npx sanity login`, then:

```bash
cd studio
npm run deploy
```

The Studio reads `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET` and `SANITY_STUDIO_STUDIO_HOST` from `studio/.env`. When asked which Studio to update, pick the existing `*.sanity.studio` host. Adding the `appId` the CLI prints to `deployment` in `studio/sanity.cli.ts` makes later deploys non-interactive.

## Credits

Started from Sanity's [Astro clean template](https://github.com/sanity-io/sanity-template-astro-clean).

## License

Client project, shared as a portfolio sample. It is not open source: the code, brand and content belong to AnimaNoire and Stefano D'Ambrosio, and no license to reuse them is granted.
