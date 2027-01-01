---
title: v6 plan, readers first
aliases: [v6 plan, Readers first plan]
type: history
current: quality.md
---

# v6 plan: readers first, no AI slop

Status: **built on branch `website-v6-readers-first`, waiting for Devin's review** · 2026-12-26 · Audited build: `main` @ `361dc42`, live at <https://dvnezkl.vercel.app/>

## 1. Who reads this site

Devin's brief (2026-12-26): the readers are executives, board members, senior industry researchers and professors, some technical and some not. Everyone must find the point fast, and the content must be presentable.

| Reader | Time | Wants | Where they get it |
|---|---|---|---|
| Executive, board member | 10 to 30 seconds | Who he is, what he does, one or two results, contact | Home hero, first sentence of each project, "In brief" |
| Engineering lead | 2 to 5 minutes | His part, tools, how the work was checked | "My part", key facts, "Technical detail" |
| Professor, researcher | 5 minutes or more | Method, validation, limits, thesis, certificates | "Technical detail", Education, Skills evidence |

**The rule that follows:** each page answers in plain words first. Specialist detail sits below it, complete and labelled, so nobody has to read past what they need.

- First sentence of a page or project: no acronym, no software name.
- "In brief" on a case study: the need, the work, the result. At most about 40 words each.
- "Technical detail": method, then validation, with full terms and numbers.
- Everything visible without a click. No accordions, filters on short lists or hidden panels.

## 2. Audit result

Lenses: `stop-slop` for the copy (pass mark 35/50), `taste-skill` §9 and §14 for the design, screenshots of all 19 pages in light, dark and phone.

Copy before v6: main pages about 25/50, case studies about 36/50. The October design pass (docs 06 and 07) had closed at critique 25/32 against a target of 26. No copy pass was on record.

| # | Finding | Fix | Status |
|---|---|---|---|
| 1 | Skill bars whose levels the data file calls "PLACEHOLDER" | Bars and levels removed; each skill names the project or role where Devin used it | Done |
| 2 | "Honest bands instead of fake percentages" | Deleted | Done |
| 3 | Slogan "Let's build cleaner, smarter energy systems" on 17 of 19 pages | Plain contact line | Done |
| 4 | Hero says "Learning across" plus seven fields | One sentence on what he does and why it matters; the fields moved to About | Done |
| 5 | Percentages and "N+" counts without a source | Percentages removed from the site and the CV (Devin: they were estimates). Counts stay (Devin: they are real) | Done, 2027-01-01 |
| 6 | One neural-network drawing for unrelated projects | One explanatory diagram per academic project | Done |
| 7 | Generic goal paragraph; Home repeats About word for word | Goal kept, padding removed; Home has its own text | Done |
| 8 | Five of eight summaries open with "A grid model" | Each opens with the plant or the need | Done |
| 9 | Problem, Approach and Result retold in the list below; "My part" twice | "In brief" in plain words, "Technical detail" for the rest; "My part" once | Done |
| 10 | "Why it matters" section | Deleted | Done |
| 11 | "Hello", "Spec sheet", "Datasheet", "Path" | Plain headings | Done |
| 12 | "A steady habit of learning AI", "Open to conversations about" | Rewritten | Done |
| 13 | Mixed spelling | British English, as in the case studies; official names keep their own spelling | Done |
| 14 | Graph paper, line art per page, tri-colour rules | Removed | Done |
| 15 | One bordered card for everything, 134 tags | One lead project, then rows; tools as plain text | Done |
| 16 | Filters on three entries; roles shown twice | Filters stay on Projects only; roles grouped by type, chart removed | Done |
| 17 | 15 to 17 uppercase labels per client page, clock, Ctrl K search | Sentence-case labels, fixed "UTC+7", search removed | Done |
| 18 | Geist on near-black with a blue accent | IBM Plex Sans, white and slate, one accent, no two-tone headings | Done |

## 3. Design direction

A technical report that a board can read: white page, dark ink, one blue taken from the diagrams, generous type, rules used only to separate records. The engineering diagrams are the only illustration.

- **IBM Plex Sans** was chosen from a rendered comparison of six faces. It separates I, l and 1, which matters beside "V/Hz" and "PSS/E 33", and stays clear at small sizes.
- No entrance or scroll animation on content. The frequency demo is the only moving part.
- The CV link is in the header of every page.

## 4. Questions for Devin

1. **Numbers (finding 5).** Where do these come from: "100% on-time sessions", "+18% efficiency", "15% power reduction", SonoDirect 19%, 12% and 23%, SCANOCR 90% and 25%, and the "N+" counts in Experience? Each one either gets its basis in a few words ("measured in ...") or goes. **Answer, 2027-01-01:** the percentages were estimates, so they left the site and the CV (decision F6). The "N+" counts are real and stay.
2. **Goal.** One concrete grid problem he wants to work on, in his own words.
3. **SCANOCR role.** The public repository lists his part as the main menu, convert, save-as and OCR back end. May the page say so? **Answer, 2027-01-01:** yes. The page now has "My part" and names the team of four.

## 5. Gate

As in [07-v5-plan.md](07-v5-plan.md) §7: type check, build, Playwright, private name scan on Devin's PC, screenshots in light, dark and phone.
