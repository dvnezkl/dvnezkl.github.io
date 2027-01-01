---
title: Website architecture
aliases: [Website architecture]
type: reference
covers: [website/src/env.d.ts, website/src/pages/, website/src/layouts/, website/src/components/, website/src/lib/, website/src/scripts/, website/src/styles/global.css, website/astro.config.mjs, website/tsconfig.json]
---

# Website architecture

Astro 7 static site with TypeScript. Every page is pre-rendered at build time; the browser gets HTML, one CSS file and small scripts. For the content files see [content-model.md](content-model.md), for tokens and visual rules [design-system.md](design-system.md), for tests and scripts [quality.md](quality.md).

## Routes (21 pages and 3 files)

| Route | Source | Layout | Notes |
|---|---|---|---|
| `/` | `pages/index.astro` | Base | Name, `lead` sentence, three facts (job, degree, number of projects, all read from the data files), CV and contact buttons; `OneLine` busbar with every client project; Background as four lines, then a small campus chart; demo |
| `/experience/` | `pages/experience.astro` | Base | `Records` with the current job in labelled areas that link to projects; then "Earlier roles", one line each, linked to the details on Education |
| `/education/` | `pages/education.astro` | Base | `Records` of degree, exchange, courses; graduation photo |
| `/projects/` | `pages/projects/index.astro` | Base | Theme filter chips, client work then student projects, one row each |
| `/projects/<slug>/` | `pages/projects/[slug].astro` | Base | One per project file (11), in layers: title and one plain sentence; "In brief" (need, work, result, my part) beside "Key facts"; lead figure; "Technical detail" (Markdown body); further figures; previous and next. Acronyms wrapped in `<abbr>` |
| `/skills/` | `pages/skills.astro` | Base | Four groups; each skill with an explanation and links to where it was used; certificates |
| `/about/` | `pages/about.astro` | Base (`contact={false}`) | Background, profile (role, place, education, focus), contact list |
| `/404.html` | `pages/404.astro` | Base | |
| `/og-card/` | `pages/og-card.astro` | none | 1200 × 630 source for `public/og.jpg`; not in the sitemap |
| `/namecard/` | `pages/namecard/index.astro` | Bare | Name card, see [card reference](../card/reference.md) |
| `/namecard/print/` | `pages/namecard/print.astro` | Bare | Print layout; not in the sitemap |
| `/namecard-qr.svg` | `pages/namecard-qr.svg.ts` | endpoint | Vector QR of the card URL |
| `/devin-ezekiel-purba.vcf` | `pages/devin-ezekiel-purba.vcf.ts` | endpoint | vCard 3.0 from `profile.yaml` |
| `/robots.txt` | `pages/robots.txt.ts` | endpoint | Allows all crawling and names `sitemap-index.xml`, built from `site` (2026-11-04) |

`public/` adds `favicon.svg`, `og.jpg` and, on `main` builds only, the CV as `CV_Devin_Ezekiel_Purba.pdf` (`scripts/legacy-paths.mjs` copies it to `/cv.pdf` for old links; the file name comes from `CV_FILE` in `src/lib/content.ts`).

## Layouts

| Layout | Used by | Provides |
|---|---|---|
| `layouts/Base.astro` | All main pages | Head (title, description, canonical, Open Graph, fonts), `ClientRouter` transitions, `Header`, `Footer` (with optional contact band), theme bootstrap, `initShell()`. Prop `canonical={false}` drops the canonical link (404 page). Only the upright IBM Plex Sans face is preloaded; italic loads when a page uses it |
| `layouts/Bare.astro` | Card pages | Minimal head with Open Graph, `noindex` option, no header or footer |

## Components

| Component | Role |
|---|---|
| `Header` | Brand, nav (the list in `lib/nav.ts`: Experience, Projects, Education, Skills, About), Download CV, theme toggle, phone menu. The phone menu button sits inside `<nav>`, right before the links it opens, so Tab and screen readers reach the links next; CSS keeps it at the right end of the bar. |
| `Footer` | Contact band, page, profile and document links, "Updated <build date>" |
| `PageHead` | Page H1 and the page's answer in one or two plain sentences |
| `NextPage` | Link at the end of Experience, Projects, Education and Skills to the next page in `lib/nav.ts` |
| `SectionHead` | Section H2 with an optional one-sentence note under it |
| `OneLine` | Home: client projects as branches of a busbar; a branch shows its project below |
| `CampusTimeline` | Education: month chart of degree, internships, campus roles and campus projects. The detail panel copies the entry from the list further down, so the text exists once. Hidden without JavaScript |
| `ProjectTimeline` | Projects: tiles by start year with the chosen project below. No bars, because client work has a start year only (D8) |
| `ProjectSymbol` | Line symbols for projects; paths in `lib/symbols.ts` |
| `Records` | Dated entries (roles, degree, courses): date left, text right, nothing collapsed. `areas` prints a long role as labelled parts with links to projects. `heading="h2"` when the list follows the page title |
| `Photo` | Responsive `<Picture>` (AVIF/WebP) with optional caption |
| `ProjectCard` | One project in a list: `lead` (large figure) or `row` (on phones the symbol replaces the figure); title, field and year, blurb, and with `tools` the software line. An `<article>` whose `h3` title holds the only link; the link's `::after` covers the card, so the whole card is clickable and draws the focus ring, while the link's name is just the title |
| `ProjectCover` | First figure, cropped by `coverFocus` / `coverZoom` in lists. Scales `sizes` by how much wider than the card a crop draws the image, so the browser loads a sharp file |
| `Instrument` | Home demo: grid frequency after a generator trip, controller on/off (`aria-pressed`); Pause/Run says what it does next (no `aria-pressed`); behaviour in `scripts/instrument.ts` |
| `Icon` | Inline SVG icon set |

## Libraries (`src/lib/`)

| File | Exports |
|---|---|
| `nav.ts` | `PAGES`: the main pages in reading order, for the header, the footer and `NextPage` |
| `content.ts` | `getProfile`, `getExperience`, `getEducation`, `getProjects` (by `order`), `getSkills`, `getCertifications` (newest first); label maps; re-exports themes |
| `timeline.ts` | `getCampusYears()`: lanes, dates and bar positions for Education; also decides which roles stay on Experience |
| `symbols.ts` | `SYMBOLS`, `SYMBOL_NAMES` |
| `themes.ts` | `THEMES`, `CATEGORY_LABEL`: one source for theme chips and labels |
| `glossary.ts` | `GLOSSARY` and helpers that wrap the first use of each acronym per page in `<abbr title>` (summary fields and rendered Markdown) |
| `dates.ts` | `BUILD_DATE`, `formatMonth`, `formatRange`, `formatDuration`, `monthsBetween`, `yearFraction`, `byRecent` |
| `url.ts` | `url(path)` builds base-aware links; `routeOf(pathname)` for active nav |
| `qr.ts` | `cardUrl(site)`, `qrSvg(text)`: level M, 4-module quiet zone |
| `transitions.ts` | Page transition animation timings |

## Client scripts (`src/scripts/`)

All start through `window.onPage(start)`, defined inline in `Base.astro` (type in `src/env.d.ts`). It runs `start` as soon as the HTML is parsed, and once more after each client-side move. Scripts drop their listeners on the next navigation.

Do not wait for `astro:page-load` alone: on a first visit it fires after the whole page has loaded (scripts, fonts and the images at the top), so early taps do nothing. Keep `onPage` inline too. As an imported module it turned three inline scripts into extra downloads and lost most of the gain (decision A16).

| Script | Loaded by | Does |
|---|---|---|
| `campus.ts` | `CampusTimeline` | Month marker, bars, "Play the years", detail panel; under 960 px the panel opens under the tapped bar |
| `project-timeline.ts` | `ProjectTimeline` | Tiles, arrow keys, previous and next; listens for `filterchange` from `filters.ts` |
| `shell.ts` | `Base.astro` | Theme toggle and memory, phone menu (Escape closes it and returns focus; it also closes when focus moves past it), header state, `toast()` |
| `filters.ts` | `projects/index.astro` | Filter chips with counts |
| `instrument.ts` | `Instrument.astro` | Damped second-order frequency model, canvas drawing, reduced-motion still frames |

## Build configuration

- `astro.config.mjs`: `site` and `base` from `SITE_URL` / `SITE_BASE`; prefetch on hover; sitemap without `/og-card` and `/namecard/print`; base `/` (user site); IBM Plex Sans variable font (upright and italic) self-hosted from `@fontsource-variable/ibm-plex-sans`.
- `tsconfig.json`: Astro strict.
- Dependencies: `astro`, `@astrojs/sitemap`, `@fontsource-variable/ibm-plex-sans`, `qrcode`. Dev: `@astrojs/check`, `@playwright/test`, `@axe-core/playwright`, `typescript`.

## Conventions

- Links: always `url("path/")` from `lib/url.ts`.
- Colours: tokens only (`var(--signal)` and so on), never literals, except the print and name-card pages.
- New interactive behaviour: a plain TS module in `src/scripts/`, started with `window.onPage(...)`, cleaned up with an `AbortController`.
- Respect `prefers-reduced-motion` in every animation.
