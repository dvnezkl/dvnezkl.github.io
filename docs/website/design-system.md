---
title: Website design system
aliases: [Website design system]
type: reference
covers: [website/src/styles/global.css, website/src/lib/themes.ts, website/src/lib/transitions.ts, website/astro.config.mjs]
---

# Website design system

A technical report that a board can read. White page, dark ink, one blue shared with the engineering diagrams, rules only where they separate records. The diagrams are the only illustration. This is the v6 direction ([plan](09-readers-first-plan.md), decisions E1 to E6); it replaced "Grid & Signal" ([history](05-visual-direction.md)). All tokens live in `website/src/styles/global.css`.

## Colour tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#ffffff` | `#151d26` | Page background |
| `--panel`, `--panel-2` | `#f4f6f8`, `#e8ecf0` | `#1d2731`, `#27323e` | Footer, name card page, photo placeholder |
| `--ink`, `--ink-2` | `#14202b`, `#4a5866` | `#e9eef3`, `#aebac6` | Text, secondary text |
| `--line`, `--line-strong` | `#d9dfe5`, `#a9b4bf` | `#303c49`, `#566473` | Rules between records, control borders |
| `--signal` (+ `-ink`, `-soft`) | `#1d5fc4` | `#8db8f7` | The only accent: links, primary button, focus ring, current page |
| `--sun`, `--leaf` (+ `--leaf-ink`) | `#c99400`, `#0e8f7e` | `#f0c33c`, `#3cc5b1` | Data colours in the demo only: phases, trip marker, controller on |
| `--figure-sheet` | `#ffffff` | `#eef1f4` | Sheet behind project figures (R12) |
| `--screen`, `--grid-line` | `var(--paper)`, ink at 6 % | `#10171f`, ink at 5 % | Demo background and its grid |

Dark mode is `:root[data-theme="dark"]`. A script in `Base.astro` sets `data-theme` from `localStorage` or the system setting before first paint.

There are no category colours: a project's field is written as text.

## Contrast matrix

The bar is WCAG 2.2 AA: 4.5:1 for text (3:1 at 24 px, or 18.66 px bold), 3:1 for graphics a reader needs (1.4.11). Check a changed token against every row in both themes. Ratios computed from the tokens on 2026-12-26; axe checks the rendered pages.

| Foreground on background | Light | Dark | Where |
|---|---|---|---|
| `--ink` on `--paper` / `--panel` | 16.52 / 15.25 | 14.56 / 12.97 | Headings, body text |
| `--ink-2` on `--paper` / `--panel` | 7.29 / 6.73 | 8.61 / 7.67 | Dates, places, captions, notes |
| `--signal` on `--paper` / `--panel` | 6.02 / 5.56 | 8.36 / 7.45 | Links, focus ring |
| `--signal-ink` on `--signal` | 6.02 | 8.80 | Primary button, skip link |
| `--leaf-ink` on `--paper` / `--panel` | 6.32 / 5.83 | 9.61 / 8.56 | Demo hint, controller on |
| `--paper` on `--ink` | 16.5 | 14.6 | Pressed chip, toast |

- **Avoid**: `--sun` is never text on light backgrounds. No opacity on text.
- **Graphics (3:1)**: a graphic needs 3:1 when it is the only carrier of the information. The demo's phase colours repeat what the labels say, so they may be lighter.

## Forced colours (Windows High Contrast)

In forced colours the browser replaces author colours with the user's palette and paints every background as `Canvas`. Anything drawn only with a background disappears: before 2026-11-04 that was every pressed state.

- Restore such parts inside `@media (forced-colors: active)`, with **system colour keywords only** (`Canvas`, `CanvasText`, `LinkText`, `SelectedItem`, `SelectedItemText`). They come from the user's theme, so this is the one exception to the tokens-only rule (decision A12).
- Pressed states (`.chip[aria-pressed="true"]`, the demo's controller buttons) use `SelectedItem` and `SelectedItemText`. Only these rules add `forced-color-adjust: none`: without it Chromium draws a `Canvas` backplate behind the text and hides it. Never apply `forced-color-adjust: none` more widely.
- Borders and outlines already take the user's colours, so anything with a border needs no rule. Check changes with Playwright's `forcedColors: "active"` in light and dark, and in Edge on Windows when possible.

## Focus

- One global ring: `:focus-visible` 2 px `--signal`, 3 px offset (global.css). Never remove an outline without drawing a replacement.
- Project cards: the title link is stretched over the card (`.title a::after`), and that pseudo-element draws the ring round the whole card. The link's own outline is turned off.
- Name card links: the list clips its corners, so the ring sits inside the row (`outline-offset: -3px`).

## Type

- **IBM Plex Sans Variable**, upright and italic, self-hosted. It tells I, l and 1 apart, which matters beside "V/Hz" and "PSS/E 33". Hierarchy comes from weight and size.
- Scale: `--step-0` 1.0625 rem body; `--step-1` and `--step-2` fluid headings; `--step-3` fluid display.
- Minimum text size 12 px (R9); in practice 14 px on every page except filter counts. `scripts/measure.mjs` checks it. No uppercase labels.
- Reading columns at most about 68 characters.

## Space and shape

`--wrap` 1120 px max width, `--gutter` clamp(18 px, 4vw, 40 px), `--header-h` 64 px. Radii `--radius-s` 4 px, `--radius` 6 px. Hairlines 1 px; the first rule of a list is `--ink`, the rest `--line`. Boxes only round figures, buttons, chips, the demo and the name card.

## Motion

| Token | Value |
|---|---|
| `--t-ui` | 180 ms, for hover and focus changes |
| `--ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |

Content does not animate in, on load or on scroll. Page transitions are a short fade: `lib/transitions.ts` (200 ms out, 360 ms in). Every animation sits inside `@media (prefers-reduced-motion: no-preference)` or stops under `reduce`. No scroll-jacking, no parallax on text.

Motion that starts by itself stops within 5 s (WCAG 2.2.2 Pause, Stop, Hide; decision A14).
- Longer motion needs a visible Pause control, like the demo.
- A test fails on any running clock-driven animation longer than 5 s.

## Responsive and touch

- Phone layout below 860 px (`max-width: 859px`) and on coarse pointers.
- Under `(pointer: coarse)`: header tools, filter chips and footer links get at least 44 × 44 px hit areas with 8 px gaps (R14). Nothing under 24 × 24 px anywhere.
- No horizontal overflow at any width, down to 320 px. Tests and `shots.mjs` check it. A grid that centres a card needs `minmax(0, 1fr)` columns, or the card grows to its longest unbroken line.
- One left edge per page. Lists of records put the date or label in a 190 px left column and the text beside it.
- Nothing sticks except the header. Key facts sit beside "In brief" from 960 px; a test fails on any overlap.

## Content style on the page

The readers are executives, board members, senior researchers and professors, technical and not. Each page answers first in plain words and puts the depth below ([plan §1](09-readers-first-plan.md)).

- First sentence of a page or project: no acronym, no software name. A test checks the project summaries.
- Everything is visible without a click: no accordions, no filters on short lists. Only Projects has filters.
- Tools are one line of plain text ("Tools: PSS/E, Python"), never a cloud of tags.
- Sentence case everywhere. No eyebrows, slogans, status dots or decorative line art.
- British English; official names keep their own spelling. "Data center" is the industry term and stays.
- Readouts and empty values use "–" (en dash), never an em dash (R17).
- Project figures always show whole on the project page (R16). Lists may crop (R1), but a crop never cuts text ([content model](content-model.md#projects)). Lines may run off the edge.
- The date line names the field ("Machine models, 2025"); the section heading already says "Client work".
