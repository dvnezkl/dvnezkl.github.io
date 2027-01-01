---
title: Website design system
aliases: [Website design system]
type: reference
covers: [website/src/styles/global.css, website/src/lib/themes.ts, website/src/lib/transitions.ts, website/astro.config.mjs]
---

# Website design system

A technical report that a board can read. Two palettes with the same roles, one for light and one for dark: tinted bands and one accent each frame a plain page, and rules appear only where they separate records. The engineering diagrams, the busbar and the timelines are the only illustration. This is the v7 direction ([plan](09-readers-first-plan.md), decisions E1 to E6); it replaced "Grid & Signal" ([history](05-visual-direction.md)). All tokens live in `website/src/styles/global.css`.

## Colour tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `--field`, `--field-deep` | `#e9edf7`, `#dae1f0` | `#1d294b`, `#151e3a` | Bands: page heads and hero; `--field-deep` for header, busbar, footer |
| `--band-ink`, `--band-ink-2` | `#1c2747`, `#454d66` | `#ffffff`, `#c9cee0` | Text on bands |
| `--accent`, `--accent-ink` | `#233f82`, `#ffffff` | `#a3bdf5`, `#0f1a38` | Navy blue or light blue: main buttons, current page, pressed chip, chosen item |
| `--mark` | `#233f82` | `#a3bdf5` | Marker on the timelines |
| `--paper` | `#ffffff` | `#0f1524` | Page background |
| `--panel`, `--panel-2` | `#f3f4f8`, `#e6e8f0` | `#182036`, `#222c47` | Detail panel, tiles, photo placeholder |
| `--ink`, `--ink-2` | `#161c2e`, `#50566a` | `#eceef6`, `#b4bbd0` | Text, secondary text |
| `--line`, `--line-strong` | `#d8dae4`, `#8d92a5` | `#2c3654`, `#66718f` | Rules between records, control borders |
| `--signal` (+ `-ink`, `-soft`) | `#2b4680` | `#a9c0f0` | Links, hover borders, focus ring |
| `--lane-edu`, `-int`, `-cam`, `-prj` | `#34528f`, `#7d4a86`, `#2a6d73`, `#5a6478` | `#9db6ea`, `#d3a9dc`, `#83c4c6`, `#b4bdcf` | The four lanes of the campus timeline. The lane name always says it too |
| `--sun`, `--leaf` (+ `--leaf-ink`) | `#b07d00`, `#0e8f7e` | `#f0c33c`, `#3cc5b1` | Data colours in the demo only |
| `--figure-sheet` | `#ffffff` | `#eceef4` | Sheet behind project figures (R12) |

The navy and slate family comes from the slate backdrop of the profile photo (decision F1).

**Bands.** `.band` (and `.band.deep`) sets the shared tokens again for a tinted ground, so any component inside it adapts without its own rules. Bands follow the theme: no section is dark in the light theme (tested).

**Light and dark.** `:root[data-theme="dark"]`, set by a script in `Base.astro` before first paint. The site follows the device setting, also when it changes while the page is open. The header button overrides it and stores the choice in `localStorage`. Switching back to the theme the device uses clears the choice, so the site follows the device again.

There are no category colours for project fields: a project's field is written as text.

## Contrast matrix

The bar is WCAG 2.2 AA: 4.5:1 for text (3:1 at 24 px, or 18.66 px bold), 3:1 for graphics a reader needs (1.4.11). Check a changed token against every row in both themes. Ratios computed from the tokens on 2026-12-26; axe checks the rendered pages.

| Foreground on background | Light | Dark | Where |
|---|---|---|---|
| `--ink` on `--paper` / `--panel` | 16.94 / 15.41 | 15.72 / 13.96 | Headings, body text |
| `--ink-2` on `--paper` / `--panel` | 7.29 / 6.63 | 9.50 / 8.44 | Dates, places, captions, notes |
| `--signal` on `--paper` / `--panel` | 9.17 / 8.34 | 9.96 / 8.84 | Links, focus ring |
| `--signal-ink` on `--signal` | 9.17 | 9.96 | Skip link |
| `--leaf-ink` on `--paper` / `--panel` | 6.32 / 5.75 | 10.30 / 9.14 | Demo hint, controller on |
| `--accent` on `--field` / `--field-deep` | 8.51 / 7.61 | 7.58 / 8.72 | Busbar and marks on bands |
| `--band-ink-2` on `--field` / `--field-deep` | 7.15 / 6.39 | 9.10 / 10.47 | Secondary text on bands |
| `--accent-ink` on `--accent` | 9.98 | 9.10 | Main button, current page, pressed chip, chosen item |
| `--lane-ink` on `--lane-edu` / `-int` / `-cam` / `-prj` | 7.64 / 6.57 / 5.94 / 5.95 | 8.94 / 9.09 / 9.26 / 9.64 | Text in timeline bars |
| `--mark` on `--paper` | 9.98 | 9.67 | Timeline marker and chosen bar |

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

`--wrap` 1200 px max width, `--gutter` clamp(18 px, 4vw, 40 px), `--header-h` 64 px. Radii `--radius-s` 4 px, `--radius` 6 px. Hairlines 1 px; the first rule of a list is `--ink`, the rest `--line`. Boxes only round figures, buttons, chips, the demo and the name card.

## Motion

| Token | Value |
|---|---|
| `--t-ui` | 180 ms, for hover and focus changes |
| `--ease` | `cubic-bezier(0.2, 0.8, 0.2, 1)` |

Content does not animate in, on load or on scroll. Two exceptions: the busbar on Home draws once (about 1 s), and a panel fades in after the reader chooses an item. "Play the years" on Education runs only when pressed and stops within 5 s; it is hidden under reduced motion. Page transitions are a short fade: `lib/transitions.ts` (200 ms out, 360 ms in). Every animation sits inside `@media (prefers-reduced-motion: no-preference)` or stops under `reduce`. No scroll-jacking, no parallax on text.

Motion that starts by itself stops within 5 s (WCAG 2.2.2 Pause, Stop, Hide; decision A14).
- Longer motion needs a visible Pause control, like the demo.
- A test fails on any running clock-driven animation longer than 5 s.

## Responsive and touch

- On phones, the project list shows symbols in place of figures, and the Education list leaves out the points of campus projects, which have their own pages.
- Phone layout below 860 px (`max-width: 859px`) and on coarse pointers.
- Under `(pointer: coarse)`: header tools, filter chips and footer links get at least 44 × 44 px hit areas with 8 px gaps (R14). Nothing under 24 × 24 px anywhere.
- No horizontal overflow at any width, down to 320 px. Tests and `shots.mjs` check it. A grid that centres a card needs `minmax(0, 1fr)` columns, or the card grows to its longest unbroken line.
- One left edge per page. Lists of records put the date or label in a 190 px left column and the text beside it.
- Nothing sticks except the header and, from 960 px, the detail panel beside the campus timeline. Key facts sit beside "In brief" from 960 px; a test fails on any overlap.

## Content style on the page

The readers are executives, board members, senior researchers and professors, technical and not. Each page answers first in plain words and puts the depth below ([plan §1](09-readers-first-plan.md)).

- First sentence of a page or project: no acronym, no software name. A test checks the project summaries.
- Every fact is in plain text without a click: the timelines are a second way in, and the full list stands below each. No accordions, no filters on short lists. Only Projects has filters.
- Tools are one line of plain text ("Tools: PSS/E, Python"), never a cloud of tags.
- Sentence case everywhere. No eyebrows, slogans, status dots or decorative line art.
- British English; official names keep their own spelling. "Data center" is the industry term and stays.
- Readouts and empty values use "–" (en dash), never an em dash (R17).
- Project figures always show whole on the project page (R16). Lists may crop (R1), but a crop never cuts text ([content model](content-model.md#projects)). Lines may run off the edge.
- The date line names the field ("Machine models, 2025"); the section heading already says "Client work".
