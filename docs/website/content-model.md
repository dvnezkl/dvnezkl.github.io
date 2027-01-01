---
title: Website content model
aliases: [Website content model]
type: reference
covers: [website/src/content.config.ts, website/src/data/, website/src/content/projects/, website/src/lib/content.ts, website/src/lib/themes.ts, website/src/lib/glossary.ts]
---

# Website content model

All content is plain files, validated by Zod schemas in `website/src/content.config.ts`. A wrong field stops `npm run check` and `npm run build` with a message. Dates are `"YYYY-MM"`; `end: present` marks an ongoing entry. Which facts are repeated in the CV: [sources of truth](../project/sources-of-truth.md).

| Collection | File | Loader | Sorted by (`lib/content.ts`) |
|---|---|---|---|
| `profile` | `src/data/profile.yaml` (one entry, id `devin`) | `file()` | n/a (`getProfile()`) |
| `experience` | `src/data/experience.yaml` | `file()` | newest first |
| `education` | `src/data/education.yaml` | `file()` | newest first |
| `skills` | `src/data/skills.yaml` | `file()` | `order` |
| `certifications` | `src/data/certifications.yaml` | `file()` | newest first |
| `projects` | `src/content/projects/*.md` (file name = slug) | `glob()` | `order` |

## profile

`name`, `givenNames`, `familyName`, `initials`, `headline`, `headlineAccent`, `tagline`, `role`, `org`, `lead` (the sentence under the name on Home), `focus` (list, shown on About), `city`, `country`, `timezone` (IANA), `coordinates`, `email`, `phone`, `links` (`linkedin`, `github`, `instagram`, all URLs), `bio` (list of paragraphs, About), `background` (Home: list of `label`, `text`, `href`, `link`; it repeats facts from the other files).

## experience

| Field | Type | Notes |
|---|---|---|
| `type` | `work` \| `internship` \| `campus` | Lane on the campus timeline. Roles that ended by September 2025 show on Education, later ones on Experience (`lib/timeline.ts`) |
| `short` | string, optional | Label on the timeline bar |
| `role` | string | Entry title |
| `org`, `place` | string | The employer is allowed here (job history) |
| `start`, `end` | month, month or `present` | |
| `summary` | string | One line |
| `points` | list, optional | Short bullets; the CV has the long STAR form |
| `areas` | list, optional | For a long role, instead of `points`: `label` (plain words), `text`, `projects` (ids of related project files). An unknown id stops the build |
| `tags` | list | Tools only: software, languages, libraries |

## education

`kind` (`degree` \| `exchange` \| `courses`), `title`, `place`, `start`, `end`, `summary`, `points`, optional `short` (timeline label), optional `thesis` (official title), optional `link` (`href`, `label`).

## skills

`order`, `name`, `items`: list of `name`, `what` (one short plain explanation) and `used` (at least one `label` and `href` to a project, role, degree or certificate). No levels: the linked work is the evidence. A test opens every link.

## certifications

`name`, `issuer`, `start`, `end`, `url`.

## projects

| Field | Type | Notes |
|---|---|---|
| `title` | string | Card and page H1 |
| `category` | theme | Main filter chip. Themes from `lib/themes.ts`: `controllers` (Plant controllers), `machines` (Machine models), `grid` (Grid studies), `ai` (AI), `iot` (IoT) |
| `also` | list of themes | Extra chips |
| `kind` | `professional` \| `academic` | Client work is listed first; academic work is under "Student projects" |
| `order` | integer | Client work 1 to 8, academic 20 and up |
| `short` | string, at most 24 characters | Label on the busbar and the project timeline |
| `symbol` | name from `lib/symbols.ts` | Drawn symbol beside that label |
| `context` | string | Key facts "Type" |
| `start`, `end` | `YYYY` or `YYYY-MM`, `end` optional or `present` | Client work: start year only (D8) |
| `blurb` | string, about 25 words | The page's answer for a reader outside the field. No acronyms, no software names (R13, tested) |
| `role` | string, optional | "My part", Devin's words (D4) |
| `problem`, `approach`, `result` | string, at most 320 characters each | "In brief": the need, the work, the result. Plain words, same rule as `blurb` (tested) |
| `stack` | list | Tools line in lists and key facts |
| `facts` | list of `label`, `value` | Key facts, 3 to 5 |
| `links` | list of `label`, `href` | For example source code |
| `figures` | list of `src` (path relative to the `.md` file), `alt`, `caption` | At least one. The first is the cover and lead figure. PNG only, metadata stripped |
| `coverFocus`, `coverZoom` | CSS `object-position`, number 1 to 3 | Card crop only; the page shows the whole figure. The crop must not cut any text: draw a 16:9 rectangle (x0, y0, w) in image pixels whose edges fall in white space, then `coverFocus` = x0 / (W − w), y0 / (H − h) and `coverZoom` = (cover width at zoom 1) / w, where the cover width is W, or H × 16/9 for figures wider than 16:9. Leave both out when no clean rectangle exists (the card then shows the whole figure) |

The Markdown body is "Technical detail", for engineers and researchers: `### Challenge` (optional), `### Method`, `### Validation`, with full terms, numbers and limits. Do not retell the summary there.

## Derived behaviour

- **Acronyms**: the first use of each `GLOSSARY` term per project page gets `<abbr title>`. Whole words only, plurals included; "PSS" inside "PSS/E" is left alone. Add new acronyms to `lib/glossary.ts`.
- **Durations**: `formatDuration` counts months inclusively (Sep 2023 to Sep 2025 = 2 yr 1 mo).
- **"present"** ends at the build date, so the site shows correct durations after each deploy.
