# AGENTS.md

Working reference for this repo: how each part is built, and which details are
load-bearing and will break something if undone. The README covers running and
deploying; everything else lives here. Keep it current: a change to one of these
systems updates its section in the same commit.

**AnimaNoire** is the website of a tattoo studio (Anima Noire Tattoo Atelier). It is
a static **Astro 7** site with a few **React 19** islands, styled with **Tailwind CSS
4**, and its content (artists, works, techniques, merch) comes from **Sanity**, edited
in a **Sanity Studio 6** that lives in the same repo.

## Layout and commands

An npm workspace (npm, not pnpm: `package-lock.json` is the lockfile).

```text
astro-app/   # the public website, deployed to Vercel
studio/      # Sanity Studio, deployed to <host>.sanity.studio
```

| Command (from the repo root)                | What it does                                  |
| ------------------------------------------- | --------------------------------------------- |
| `npm install`                               | Installs both workspaces                      |
| `npm run dev`                               | Website (:4321) and Studio (:3333) together   |
| `npm run build --workspace=astro-app`       | `astro check` (the type-check) then the build |
| `npm run format --workspace=astro-app`      | Prettier on the site                          |
| `npm run lint --workspace=studio`           | ESLint 10 (flat config) on the Studio         |
| `npm run typecheck --workspace=studio`      | `tsc --noEmit` on the Studio                  |
| `npx sanity schema validate` (in `studio/`) | Validates the content schema                  |

There is no test suite. `astro check` must report 0 errors. Visual changes are checked
in the browser by the owner; do not start dev servers or drive a browser yourself.

Node **22.23.4 or later** (Astro 7's minimum), declared in `engines` in both the root
and `astro-app` `package.json`, which is what Vercel reads.

## Where to edit

| What                            | File                                                    |
| ------------------------------- | ------------------------------------------------------- |
| GROQ queries                    | `astro-app/src/lib/queries.ts`                          |
| Content types and fetch helpers | `astro-app/src/utils/sanity.ts`                         |
| Sanity image URLs               | `astro-app/src/utils/image.ts` (`urlFor`)               |
| Navigation entries              | `astro-app/src/routes/routes.ts`                        |
| Colours (theme tokens)          | `:root` and `@theme inline` in `src/styles/globals.css` |
| The logo, everywhere            | `astro-app/src/components/Logo.astro`                   |
| Loader timing                   | constants in `Loader.astro`, animation in `Logo.astro`  |
| Scroll-reveal timing            | constants at the top of `src/utils/animations.ts`       |
| Content schema                  | `studio/src/schemaTypes/`                               |
| Studio project, dataset, host   | `studio/sanity.cli.ts`, `studio/sanity.config.ts`       |

## Content (Sanity)

- Content is fetched **at build time** (`output: 'static'`). An edit in the Studio
  reaches the site only with a new Vercel deploy.
- `@sanity/astro` provides the `sanity:client` module; `src/utils/sanity.ts` wraps every
  query in a typed helper. Pages call those helpers, never `fetch` directly.
- Document types: `artist` (name, surname, slug, ruolo, instagram, mainImage, body,
  galleryImages), `artwork`, `technique`, `merchandise`, plus `blockContent` for
  Portable Text. Artist pages (`/artista/[slug]`) are generated from `getAllArtists()`.
- Image URLs use `createImageUrlBuilder` from `@sanity/image-url` v2. The v1 default
  export is gone; don't reintroduce it.
- Use `fullName(artist)` for "name surname". Astro 7 collapses whitespace between two
  adjacent expressions, so `{artist.name} {artist.surname}` rendered as "AlbaBaca".
- The site and the Studio share the Sanity project. The site reads
  `PUBLIC_SANITY_STUDIO_PROJECT_ID` / `PUBLIC_SANITY_STUDIO_DATASET` (or the
  `PUBLIC_SANITY_*` names) in `astro.config.mjs`; the Studio reads `SANITY_STUDIO_*`.

## Styling (Tailwind 4)

- Tailwind runs through `@tailwindcss/vite`; there is no `tailwind.config` and no
  PostCSS config. The theme is in `src/styles/globals.css`.
- The colour tokens are **bare HSL triples** (`--background: 0 0% 3.9%`, the shadcn
  convention) mapped to Tailwind colours in `@theme inline` as `hsl(var(--x))`. Using
  `var(--background)` directly as a colour is invalid and the browser drops it.
- **The site stylesheets are imported into `layer(base)`, after `@import 'tailwindcss'`.**
  Tailwind 4 emits real cascade layers, and unlayered CSS beats every layer: when
  `index.css` was unlayered its `body` rule overrode the theme and the site turned
  white. Any new stylesheet goes in the same way. `fonts.css` (embedded fonts, ~1 MB)
  is imported unlayered from `globals.css` itself; a nested `@import` inside a layered
  file is left unresolved.
- Tailwind 4 renamed some utilities (`shadow-sm` → `shadow-xs`, `shadow` →
  `shadow-sm`, `backdrop-blur-sm` → `backdrop-blur-xs`, `outline-none` →
  `outline-hidden`). Use the v4 names.
- `components/ui/` is shadcn (new-york). `components.json` has no Tailwind config path
  on purpose (Tailwind 4).

## Client-side navigation (ClientRouter): read before writing any `<script>`

The layout uses `<ClientRouter />`. In Astro 7 the router runs each script **once per
browser session**: a page that contains an already-run script (same `src`, or same
inline text) does not run it again. Astro 5 re-ran inline scripts; this changed with
the upgrade and caused the black-screen bug on returning to the home page.

So a script that touches page DOM must:

1. register its listeners once (a `window.__xReady` guard, or module scope),
2. do its work on `astro:page-load` (fires on the first load, after `window` `load`,
   and after every navigation), and look elements up at that moment,
3. tear down per-page listeners before the next swap (`astro:before-swap`, or an
   `AbortController`).

Never rely on a component script running again when its component reappears. Current
users of the pattern: `Loader.astro`, `Navbar.astro`, `utils/animations.ts` (called
from `Layout.astro`).

## Loader

`Loader.astro` is rendered on the home page only. It shows **once per browser session**
(`sessionStorage.loaderSeen`).

- The logo is `<Logo draw />`: every contour's outline draws at once, then the fill
  fades in, with a slight scale "breathe". The animation CSS lives in `Logo.astro`.
- The loader closes when **its CSS animations have actually finished**
  (`getAnimations({ subtree: true })`), holds the finished logo
  `HOLD_AFTER_ANIMATION_MS` (120 ms), then fades out over `FADE_OUT_MS` (700 ms, must
  match the `#loader` transition). No fixed duration to keep in sync.
- It must never flash once seen: an inline script removes it before first paint on
  full loads, and `astro:after-swap` removes it before paint after client navigation.
- It is selected by `id="loader"`. A class selector such as `div.fixed.inset-0` also
  matches the mobile menu overlay and the lightbox.

## Logo

- `src/assets/logo.svg` is a **vector trace** of the original logo, which only existed
  as a 1080 px JPEG. One `evenodd` path in a 1080×1080 viewBox, split into 42
  contours by `M` commands (the loader draws each contour separately).
- `Logo.astro` renders it inline at `min(70vw, 420px)`, white. The header uses
  `<Logo />` at the same size and position as the loader's, so when the loader fades
  out the logo is already in place. Keep the two the same size.
- `public/logo.svg` is a white copy of the same path for `<img>` use (the footer),
  where `currentColor` would resolve to black. Keep it in sync with the asset.
- To retrace from a raster: `potrace logo.bmp --invert -b svg --flat -t 4 -O 0.2`
  (white logo on black), then convert the relative path to absolute coordinates.
- `logo.png` is still used by the navbar and as the favicon.

## Scroll reveal

Elements with `data-animation` (and optional `data-delay`, in seconds) fade in when
they enter the viewport. Most also carry `opacity-0` as their hidden starting state.
`utils/animations.ts` uses one `IntersectionObserver` and a CSS opacity transition;
the element always ends visible, and reduced motion shows it straight away. It is
opacity only on purpose: the old Motion version never moved anything either (its
`y`/`scale` targets equalled the start values). `fadeInScale` is slightly slower.

## Security and dependencies

- Root `package.json` `overrides` pin patched versions of transitive packages
  (`ws`, `js-yaml`, `smol-toml`, `minimatch`) until their parents update. Re-check them
  when updating Sanity, and remove ones the parents no longer need.
- `npm audit` should only show `tar` inside the Sanity CLI's optional `skills`
  command, which this project never runs. Dependabot `tar` alerts were dismissed as
  "not used" for that reason.
- `.github/workflows/validate.yml` runs Sanity's template validator on every push, and
  Renovate uses Sanity's starter-template preset; both come from the original template.

## Known issues (not fixed)

- Desktop nav links are `<a>` inside `<button>` (invalid HTML).
- The artist bio uses `prose`, but `@tailwindcss/typography` is not installed, so it
  has no effect (true before the upgrade too).
- `Merch.astro` is commented out on the home page and repeats each item three times,
  like placeholder data.
- The loader logo scales to 1.04 while it fades, so for a moment it doesn't match the
  header logo exactly.
- `studio/sanity.cli.ts` has no `deployment.appId`, so `sanity deploy` asks which
  Studio to update. Add the `appId` it prints.
