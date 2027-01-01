import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { GLOSSARY } from "../src/lib/glossary";

const pages = ["", "experience/", "education/", "projects/", "projects/sonodirect/", "projects/tw-fault-locator/", "skills/", "about/", "namecard/", "namecard/print/"];

// axe marks some colour-contrast checks "incomplete": it cannot decide them (text over a gradient or an image,
// symbols, one-character text). Each kind below was resolved by sampling the rendered pixels in both themes
// (accessibility audit, 2026-11-02). A node outside this list fails the test until someone measures it and adds it.
const CONTRAST_REVIEWED: { within: string; why: string }[] = [
  { within: ".card .text", why: "the title link's transparent overlay covers the text; the pixels behind it are the plain page colour in both themes, 6.7:1 or more (2026-12-26)" },
  { within: "[data-rail]", why: "tiles and years scrolled out of the rail on phones; ink-2 and ink on the page colour, 7.3:1 or more in both themes (2026-12-26)" },
  { within: "[data-shown]", why: "visually hidden 'Showing n of m' for screen readers" },
];

async function axeFindings(page: Page, within?: string) {
  const impacts = ["minor", "moderate", "serious", "critical"];
  const axe = new AxeBuilder({ page });
  const results = await (within ? axe.include(within) : axe).analyze();
  const violations = results.violations.filter((v) => impacts.includes(v.impact ?? "")).map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  const unreviewed: string[] = [];
  for (const n of results.incomplete.find((r) => r.id === "color-contrast")?.nodes ?? []) {
    const target = String(n.target[0]);
    const known = await page
      .locator(target)
      .first()
      .evaluate((el, list) => list.some((s) => el.closest(s)), CONTRAST_REVIEWED.map((r) => r.within))
      .catch(() => false);
    if (!known) unreviewed.push(target);
  }
  return { violations, unreviewed };
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  return errors;
}

for (const path of pages) {
  test(`page /${path} renders without errors or sideways scroll`, async ({ page }) => {
    const errors = collectErrors(page);
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });

  test(`page /${path} has no squeezed text or leftover placeholders`, async ({ page }) => {
    await page.goto(path);
    // A text block crushed into a narrow column (one word per line) means a grid track went wrong.
    const squeezed = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("body *")]
        .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim().length >= 24))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const lh = parseFloat(getComputedStyle(el).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.4;
          return r.width > 0 && r.width < 120 && r.height / lh >= 4;
        })
        .map((el) => (el.textContent ?? "").trim().slice(0, 40)),
    );
    expect(squeezed).toEqual([]);
    const text = await page.locator("body").innerText();
    expect(text).not.toMatch(/placeholder|image to come|replace with/i);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`page /${path} has no accessibility violations and no unreviewed contrast checks (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(path);
      const { violations, unreviewed } = await axeFindings(page);
      expect(violations).toEqual([]);
      expect(unreviewed, "incomplete colour-contrast nodes not in CONTRAST_REVIEWED").toEqual([]);
    });
  }

  test(`page /${path} has one h1 and no skipped heading levels`, async ({ page }) => {
    await page.goto(path);
    // Read the accessibility tree, which is what screen readers list, not the raw DOM.
    const levels = [...(await page.locator("body").ariaSnapshot()).matchAll(/- heading ".*?" \[level=(\d)\]/g)].map((m) => Number(m[1]));
    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    levels.forEach((l, i) => expect(l, `heading ${i + 1} jumps from h${levels[i - 1]} to h${l}`).toBeLessThanOrEqual((levels[i - 1] ?? 0) + 1));
  });
}

// States a first-load scan never sees (the scan above only checks pages as they load).
const openStates: { name: string; path: string; phone?: boolean; within?: string; open: (page: Page) => Promise<unknown> }[] = [
  // The page behind the open menu is half covered; the scans above check it uncovered.
  { name: "phone menu open", path: "skills/", phone: true, within: ".site-header", open: (page) => page.locator("[data-menu-toggle]").click() },
  { name: "project filter applied", path: "projects/", open: (page) => page.locator('[data-filter="ai"]').click() },
  { name: "campus entry chosen", path: "education/", open: (page) => page.locator('[data-row="sonodirect"]').click() },
  { name: "name card QR open", path: "namecard/", open: (page) => page.getByRole("button", { name: "Show QR" }).click() },
];
for (const state of openStates) {
  test(`no accessibility violations with the ${state.name}`, async ({ page }, info) => {
    test.skip(state.phone === true && info.project.name !== "mobile", "phone layout only");
    for (const scheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto(state.path);
      await state.open(page);
      await page.waitForTimeout(450); // let open and filter transitions finish
      const { violations, unreviewed } = await axeFindings(page, state.within);
      expect(violations, scheme).toEqual([]);
      expect(unreviewed, scheme).toEqual([]);
    }
  });
}

test("forced colours keep the pressed filter visible", async ({ page }) => {
  // Windows High Contrast paints author backgrounds as Canvas; the pressed state was lost (2026-11-02).
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("projects/");
  await page.locator('[data-filter="ai"]').click();
  await page.waitForTimeout(350);
  const [pressed, unpressed] = await page.evaluate(() => ["true", "false"].map((v) => getComputedStyle(document.querySelector(`.chip[aria-pressed="${v}"]`)!).backgroundColor));
  expect(pressed).not.toBe(unpressed);
});

test("filter chips read as label and count", async ({ page }) => {
  await page.goto("projects/");
  // The count used to join the label in the spoken name ("AI3").
  await expect(page.getByRole("button", { name: "AI 3", exact: true })).toHaveCount(1);
});

test("the phone menu comes next in the Tab order and closes when focus moves on", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone layout only");
  // The links used to come before the button, so Tab went behind the open menu (WCAG 2.4.3, 2.4.11; 2026-11-02).
  await page.goto("projects/");
  const button = page.locator("[data-menu-toggle]");
  await button.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator("[data-nav] a").first()).toBeFocused();
  const links = await page.locator("[data-nav] a").count();
  for (let i = 1; i < links; i++) await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("header .cv")).toBeFocused();
});

test("project cards are headed links with short names", async ({ page }) => {
  for (const path of ["projects/"]) {
    await page.goto(path);
    const cards = page.locator(".card");
    expect(await cards.count()).toBeGreaterThanOrEqual(4);
    for (const card of await cards.all()) {
      const link = card.locator("h3 a");
      await expect(link).toHaveCount(1);
      // The whole card used to be one link whose name ran to 280 characters.
      expect((await link.innerText()).length, `/${path}`).toBeLessThanOrEqual(80);
    }
  }
});

test("motion that starts by itself stops within five seconds", async ({ page }) => {
  // WCAG 2.2.2: the live dot and the header ornaments used to loop forever (2026-11-04).
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const path of ["", "education/", "projects/", "projects/sonodirect/", "skills/"]) {
    await page.goto(path);
    const endless = await page.evaluate(() =>
      document
        .getAnimations()
        // Only clock-driven, running animations: scroll-driven reveals and hover-only art are not automatic.
        .filter((a) => a.timeline === document.timeline && a.playState === "running")
        .filter((a) => Number(a.effect?.getComputedTiming().endTime) > 5000)
        .map((a) => `${(a as CSSAnimation).animationName ?? "?"} on ${(a.effect as KeyframeEffect).target?.getAttribute("class")}`),
    );
    expect(endless, `/${path}`).toEqual([]);
  }
});

test("robots.txt allows crawling and names the sitemap", async ({ request }) => {
  const res = await request.get("robots.txt");
  expect(res.status()).toBe(200);
  expect(await res.text()).toMatch(/^Sitemap: https?:\/\/\S+\/sitemap-index\.xml$/m);
});

test("content is in the HTML before any JavaScript runs", async ({ request }) => {
  const html = await (await request.get("")).text();
  expect(html).toMatch(/<h1[^>]*>Devin Ezekiel Purba<\/h1>/);
  const exp = await (await request.get("experience/")).text();
  expect(exp).toContain("Power System Engineer");
  expect(exp).toContain('property="og:image"');
});

test("a busbar branch on home opens its project, and project figures load", async ({ page }) => {
  await page.goto("");
  await page.locator('[data-pick="synchronous-condenser-model"]').click();
  await expect(page.locator("[data-oneline] [data-panel]:visible")).toHaveCount(1);
  await page.locator("[data-oneline] [data-panel]:visible .btn").click();
  await expect(page).toHaveURL(/\/projects\/synchronous-condenser-model\/$/);
  const imgs = page.locator(".lead img, .figs img");
  expect(await imgs.count()).toBeGreaterThanOrEqual(1);
  for (const img of await imgs.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    expect(await img.getAttribute("alt")).toBeTruthy();
  }
});

test("case studies state the author's own part once, when it is known", async ({ page }) => {
  for (const path of ["projects/tw-fault-locator/", "projects/scanocr/"]) {
    await page.goto(path);
    await expect(page.locator("dt", { hasText: "My part" }), path).toHaveCount(1);
  }
  await page.goto("projects/sonodirect/");
  await expect(page.locator("dt", { hasText: "My part" })).toHaveCount(0);
});

test("project summaries use plain words, for readers outside the field", async ({ request }) => {
  // The sentence under the title and the need, work and result carry no acronym from the glossary and no engineering
  // software name; those belong in "Technical detail" (docs/website/content-model.md).
  const list = await (await request.get("projects/")).text();
  const slugs = [...new Set([...list.matchAll(/projects\/([a-z0-9-]+)\//g)].map((m) => m[1]))];
  expect(slugs.length).toBeGreaterThanOrEqual(11);
  const jargon = new RegExp(`\\b(${Object.keys(GLOSSARY).join("|")}|PSS/E|PSCAD|EMTDC|MATLAB|Simulink|PowerFactory|Fortran|TensorFlow)\\b`);
  for (const slug of slugs) {
    const html = await (await request.get(`projects/${slug}/`)).text();
    const blurb = html.match(/<p class="blurb"[^>]*>(.*?)<\/p>/s)?.[1] ?? "";
    const brief = html.match(/<h2 id="h-brief"[^>]*>.*?<\/dl>/s)?.[0].split("My part")[0] ?? "";
    expect(brief, slug).toContain("The result");
    const plain = `${blurb} ${brief}`.replace(/<[^>]+>/g, " ");
    expect(plain.match(jargon)?.[0], slug).toBeUndefined();
  }
});

test("every skill points to work that exists", async ({ page, request }) => {
  await page.goto("skills/");
  const hrefs = await page.locator(".used a").evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).href))]);
  expect(hrefs.length).toBeGreaterThan(10);
  for (const href of hrefs) {
    const { origin, pathname, hash } = new URL(href);
    const res = await request.get(origin + pathname);
    expect(res.status(), href).toBe(200);
    if (hash) expect(await res.text(), href).toContain(`id="${hash.slice(1)}"`);
  }
});

test("controls answer before the page has finished loading", async ({ page }, info) => {
  // They used to wait for the window's load event, so early taps did nothing on a slow connection (2027-01-01).
  // One extra image that never arrives holds that event back on every page.
  await page.route("**/held-back.png", () => {});
  await page.route((url) => url.pathname.endsWith("/"), async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace("</body>", '<img src="/held-back.png" alt="" /></body>') });
  });
  const html = page.locator("html");
  for (const [path, control, result] of [
    ["", '[data-pick="tw-fault-locator"]', '[data-panel="tw-fault-locator"]'],
    ["projects/", '[data-tile="tw-fault-locator"]', '[data-stage="tw-fault-locator"]'],
    ["education/", '[data-row="sonodirect"]', '[data-row="sonodirect"][aria-pressed="true"]'],
  ]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await page.locator(control).click();
    await expect(page.locator(result), `/${path}`).toBeVisible({ timeout: 2000 });
    const before = await html.getAttribute("data-theme");
    await page.locator("[data-theme-toggle]:visible").first().click();
    await expect(html).not.toHaveAttribute("data-theme", before!, { timeout: 2000 });
    if (info.project.name === "mobile") {
      await page.locator("[data-menu-toggle]").click();
      await expect(page.locator("[data-nav]")).toHaveAttribute("data-open", "", { timeout: 2000 });
    }
    // The page must still be loading here, or this test proves nothing.
    expect(await page.evaluate(() => document.readyState), `/${path}`).toBe("interactive");
  }
});

test("controls start once per page, also after moving between pages", async ({ page }, info) => {
  const shown = page.locator("[data-stage]:visible");
  const html = page.locator("html");
  const open = async (name: string) => {
    if (info.project.name === "mobile") await page.locator("[data-menu-toggle]").click();
    await page.locator("[data-nav]").getByRole("link", { name, exact: true }).click();
    await expect(page.locator("h1")).toContainText(name);
  };
  await page.goto("");
  for (const visit of ["first visit", "second visit"]) {
    await open("Projects");
    // A control started twice would skip a project or switch the theme back.
    await page.locator('[data-tile="pumped-storage-dfim-model"]').click();
    await shown.locator('[data-go="1"]').click();
    await expect(shown, visit).toHaveAttribute("data-stage", "tw-fault-locator");
    const before = await html.getAttribute("data-theme");
    await page.locator("[data-theme-toggle]:visible").first().click();
    await expect(html, visit).not.toHaveAttribute("data-theme", before!);
    await open("Skills");
  }
});

test("theme choice survives navigation", async ({ page }) => {
  await page.goto("");
  const before = await page.evaluate(() => document.documentElement.dataset.theme);
  await page.locator("[data-theme-toggle]").click();
  const after = await page.evaluate(() => document.documentElement.dataset.theme);
  expect(after).not.toBe(before);
  await page.goto("skills/");
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(after);
});

test("the first screen says the job, the degree and the number of projects", async ({ page }) => {
  await page.goto("");
  await expect(page.locator(".hero .facts dt")).toHaveText(["Job", "Degree", "Projects"]);
  await expect(page.locator(".hero .facts")).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".hero .actions")).toBeInViewport({ ratio: 1 });
});

test("experience lists the earlier roles and links the current job to its projects", async ({ page, request }) => {
  await page.goto("experience/");
  const hrefs = (sel: string) => page.locator(sel).evaluateAll((els) => els.map((a) => (a as HTMLAnchorElement).href));
  const roles = await hrefs(".earlier li a");
  expect(roles).toHaveLength(6);
  const education = await (await request.get("education/")).text();
  for (const href of roles) expect(education, href).toContain(`id="${new URL(href).hash.slice(1)}"`);
  // Every client project belongs to one part of the job.
  const projects = await hrefs(".areas .rel a");
  expect(new Set(projects).size).toBe(8);
  for (const href of projects) expect((await request.get(href)).status(), href).toBe(200);
});

test("main pages lead to the next one in the order of the menu", async ({ page }) => {
  await page.goto("experience/");
  const menu = await page.locator(".nav-links a").evaluateAll((els) => els.slice(0, 5).map((a) => new URL((a as HTMLAnchorElement).href).pathname));
  for (const path of menu.slice(1)) {
    await page.locator(".next-page a").click();
    await expect(page).toHaveURL((u) => u.pathname === path);
  }
  await expect(page.locator(".next-page")).toHaveCount(0);
});

test("every role and degree is readable without a click", async ({ page }) => {
  await page.goto("experience/");
  await expect(page.locator(".records > li")).toHaveCount(1);
  await page.goto("education/");
  await expect(page.locator(".records > li")).toHaveCount(11);
  await expect(page.locator(".records > li").first()).toHaveAttribute("id", "ui-bachelor");
  await expect(page.locator("[data-row]")).toHaveCount(11);
  await expect(page.locator("details")).toHaveCount(0);
  // Skills link to single roles, and old links to roles on Experience forward.
  await page.goto("experience/#teep-ntust");
  await expect(page).toHaveURL(/\/education\/#teep-ntust$/);
  await expect(page.locator("#teep-ntust .title")).toBeInViewport();
});

test("campus timeline: the marker and the bars work by pointer and keyboard", async ({ page }) => {
  await page.goto("education/");
  const now = page.locator("[data-now]");
  await page.locator('[data-row="teep-ntust"]').click();
  await expect(page.locator("[data-panel] h3")).toHaveText("Research Intern, Taiwan Experience Education Program");
  await expect(now).toContainText("June 2024");
  await page.locator("[data-scrub]").focus();
  await page.keyboard.press("ArrowRight");
  await expect(now).toContainText("July 2024");
  await page.keyboard.press("Home");
  await expect(now).toContainText("August 2021");
  await expect(now).toContainText("1 entry");
  await page.locator('[data-step="1"]').click();
  await expect(page.locator("[data-panel] h3")).toHaveText("Expert Project Assistant");
});

test("diagrams stay inside their frame in the busbar and the project timeline", async ({ page }) => {
  for (const [path, pick] of [["", "[data-pick]"], ["projects/", "[data-tile]"]]) {
    await page.goto(path);
    for (const button of await page.locator(pick).all()) {
      await button.click();
      const spill = await page.locator(".sheet:visible").evaluate(async (sheet) => {
        const img = sheet.querySelector("img")!;
        await img.decode().catch(() => {});
        const [s, i] = [sheet.getBoundingClientRect(), img.getBoundingClientRect()];
        return Math.max(i.bottom - s.bottom, i.right - s.right, s.top - i.top, s.left - i.left);
      });
      expect(spill, await button.innerText()).toBeLessThanOrEqual(0);
    }
  }
});

test("project timeline: tiles, arrow keys and the field filter agree", async ({ page }) => {
  await page.goto("projects/");
  const shown = page.locator("[data-stage]:visible");
  await expect(shown).toHaveCount(1);
  await page.locator('[data-tile="pumped-storage-dfim-model"]').click();
  await expect(shown).toHaveAttribute("data-stage", "pumped-storage-dfim-model");
  await page.keyboard.press("ArrowRight");
  await expect(shown).toHaveAttribute("data-stage", "tw-fault-locator");
  await page.locator('[data-filter="controllers"]').click();
  await expect(page.locator("[data-tile]:enabled")).toHaveCount(3);
  await expect(shown).toHaveAttribute("data-stage", "biogas-chp-plant-controller");
});

for (const scheme of ["light", "dark"] as const) {
  test(`every section is ${scheme} in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of ["", "experience/", "education/", "projects/", "projects/tw-fault-locator/", "skills/", "about/"]) {
      await page.goto(path);
      const wrong = await page.evaluate((dark) => {
        return ["body", ".site-header", ".band", ".site-footer"].flatMap((sel) =>
          [...document.querySelectorAll(sel)].filter((el) => {
            const [r, g, b] = getComputedStyle(el).backgroundColor.match(/[\d.]+/g)!.map(Number);
            return (0.2126 * r + 0.7152 * g + 0.0722 * b < 128) !== dark;
          }).map((el) => el.className || el.tagName),
        );
      }, scheme === "dark");
      expect(wrong, path).toEqual([]);
    }
  });
}

test("the theme follows the device until the reader chooses, and can return to it", async ({ page }) => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.theme);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("");
  expect(await theme()).toBe("light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect.poll(theme).toBe("dark");
  await expect(page.locator("[data-theme-toggle]")).toHaveAttribute("aria-label", "Switch to light theme");
  // A choice holds while the device changes.
  await page.locator("[data-theme-toggle]").click();
  expect(await theme()).toBe("light");
  await page.reload();
  expect(await theme()).toBe("light");
  // Going back to the device's theme clears the choice.
  await page.locator("[data-theme-toggle]").click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(theme).toBe("light");
});

test("project theme filters show client and academic work together", async ({ page }) => {
  await page.goto("projects/");
  const total = await page.locator("[data-kind]").count();
  await page.locator('[data-filter="machines"]').click();
  await expect(page.locator("[data-shown]")).toHaveText(`Showing 3 of ${total}`);
  await page.locator('[data-filter="ai"]').click();
  await expect(page.locator("[data-kind~='ai']:visible")).toHaveCount(3);
  await page.locator('[data-filter="all"]').click();
  await expect(page.locator("[data-shown]")).toHaveText(`Showing ${total} of ${total}`);
});

test("the closed phone menu does not block taps on the page", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone layout only");
  await page.goto("projects/");
  const hit = await page.evaluate(() => document.elementFromPoint(150, 150)?.closest(".site-header") === null);
  expect(hit).toBe(true);
});

test("the key facts never cover the summary or the figures", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "the key facts sit beside the summary only on wide screens");
  for (const size of [{ width: 1000, height: 900 }, { width: 1280, height: 900 }, { width: 1920, height: 1200 }]) {
    await page.setViewportSize(size);
    await page.goto("projects/pumped-storage-dfim-model/");
    const worst = await page.evaluate(() => {
      const s = document.querySelector(".facts")!.getBoundingClientRect();
      return Math.max(
        ...[...document.querySelectorAll(".brief, .lead, .detail, .figs, .pager")].map((o) => {
          const r = o.getBoundingClientRect();
          return Math.max(0, Math.min(s.right, r.right) - Math.max(s.left, r.left)) * Math.max(0, Math.min(s.bottom, r.bottom) - Math.max(s.top, r.top));
        }),
      );
    });
    expect(worst, `overlap at ${size.width} × ${size.height}`).toBe(0);
  }
});

test("project lead figures show the whole image", async ({ page }) => {
  for (const slug of ["ccgt-excitation-limiters", "datacenter-grid-compliance", "tw-fault-locator"]) {
    await page.goto(`projects/${slug}/`);
    const img = page.locator(".lead img");
    await expect(img).toBeVisible();
    await img.evaluate((el: HTMLImageElement) => el.decode());
    const [box, frame] = await Promise.all([img.boundingBox(), page.locator(".lead .figure").boundingBox()]);
    expect(box && frame).toBeTruthy();
    expect(box!.y + box!.height).toBeLessThanOrEqual(frame!.y + frame!.height + 1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(frame!.x + frame!.width + 1);
  }
});

test("zoomed card covers load an image wide enough to stay sharp", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "desktop cards at device scale 1");
  await page.goto("projects/");
  const covers = page.locator(".card .cover.cropped img");
  expect(await covers.count()).toBeGreaterThanOrEqual(1);
  for (const img of await covers.all()) {
    await img.scrollIntoViewIfNeeded();
    await img.evaluate((el: HTMLImageElement) => el.decode());
    // object-fit: cover widens figures wider than the card, then --zoom enlarges them; the file must cover that width.
    const [natural, drawn] = await img.evaluate((el: HTMLImageElement) => {
      const zoom = Number(getComputedStyle(el.closest(".cover")!).getPropertyValue("--zoom"));
      const cover = Math.max(el.offsetWidth, (el.offsetHeight * el.naturalWidth) / el.naturalHeight);
      return [el.naturalWidth, cover * zoom];
    });
    const href = await img.evaluate((el) => el.closest(".card")?.querySelector("a")?.getAttribute("href") ?? "");
    expect(natural, href).toBeGreaterThanOrEqual(drawn * 0.95);
  }
});

test("acronyms are expanded once, at first use", async ({ page }) => {
  await page.goto("projects/pumped-storage-dfim-model/");
  await expect(page.locator('abbr:text-is("DFIM")')).toHaveCount(1);
  await expect(page.locator('abbr:text-is("DFIM")')).toHaveAttribute("title", "doubly fed induction machine");
  expect(await page.locator("main").innerText()).toContain("PSS/E");
  await expect(page.locator('abbr:text-is("PSS")')).toHaveCount(0);
  // Whole acronyms only: "LVRT" used to match "LV", and plurals keep their expansion.
  await page.goto("projects/biogas-chp-plant-controller/");
  await expect(page.locator('abbr:text-is("LVRT")')).toHaveAttribute("title", "low-voltage ride-through");
  await page.goto("projects/datacenter-grid-compliance/");
  await expect(page.locator('abbr:text-is("PSU")')).toHaveCount(1);
});

test("home shows every client case study on the busbar", async ({ page }) => {
  await page.goto("");
  await expect(page.locator("[data-pick]")).toHaveCount(8);
});

test("instrument trips, reports a nadir and settles with the controller on", async ({ page }) => {
  await page.goto("");
  await page.locator('[data-ctl="on"]').click();
  await expect(page.locator('[data-ctl="on"]')).toHaveAttribute("aria-pressed", "true");
  await page.locator("[data-instrument]").scrollIntoViewIfNeeded();
  // The instrument trips once by itself. A second trip during that swing goes lower, so let it settle first.
  await expect(page.locator("[data-settle]")).toHaveText(/^\d+\.\d$/, { timeout: 10_000 });
  await page.locator("[data-trip]").click();
  await expect(page.locator("[data-settle]")).toHaveText(/^\d+\.\d$/, { timeout: 10_000 });
  const nadir = Number(await page.locator("[data-nadir]").textContent());
  expect(nadir).toBeGreaterThan(49.5);
  expect(nadir).toBeLessThan(50);
});

test("reduced motion: instrument is static and still answers a trip", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("");
  await expect(page.locator("[data-status]")).toHaveText("Still image");
  await expect(page.locator("[data-run]")).toBeHidden();
  await page.locator("[data-trip]").click();
  await expect(page.locator("[data-nadir]")).toHaveText(/^49\.\d\d$/);
  await context.close();
});

test("contact card is a valid vCard", async ({ request }) => {
  const res = await request.get("devin-ezekiel-purba.vcf");
  expect(res.status()).toBe(200);
  const body = await res.text();
  expect(body.startsWith("BEGIN:VCARD\r\nVERSION:3.0\r\n")).toBe(true);
  expect(body).toContain("FN:Devin Ezekiel Purba");
  expect(body).toContain("TEL;TYPE=CELL:+6281291615474");
  expect(body.trimEnd().endsWith("END:VCARD")).toBe(true);
});

test("the CV downloads under a file name that says whose it is", async ({ page }) => {
  // A file called cv.pdf says nothing in a downloads folder (asked by Devin, 2026-10-21). The address carries the name,
  // so saving from the PDF viewer or sharing the link gives the same file name as the Download button.
  for (const path of ["", "about/"]) {
    await page.goto(path);
    const link = page.getByRole("link", { name: "Download CV" }).first();
    await expect(link, `/${path}`).toHaveAttribute("href", /\/CV_Devin_Ezekiel_Purba\.pdf$/);
    await expect(link, `/${path}`).toHaveAttribute("download", "");
  }
});

test("the CV and its old address serve a PDF", async ({ request }) => {
  const cv = await request.get("CV_Devin_Ezekiel_Purba.pdf");
  test.skip(cv.status() !== 200, "the CV is compiled on main builds only");
  for (const path of ["CV_Devin_Ezekiel_Purba.pdf", "cv.pdf", "Personal-Profile-Portfolio/cv.pdf"]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect((await res.body()).subarray(0, 5).toString(), path).toBe("%PDF-");
  }
});

test("pages fit a 320 px phone without sideways scroll", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "phone widths only");
  // The name card once grew to its longest contact row (bug found 2026-10-14).
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ["", "experience/", "education/", "projects/", "projects/tw-fault-locator/", "namecard/"]) {
    await page.goto(path);
    // Compare with 320, not innerWidth: a phone browser widens its layout viewport to fit the content.
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `/${path}`).toBeLessThanOrEqual(320);
  }
});

test("old project-site and /card/ links forward to the new pages", async ({ page, request }) => {
  // Printed name cards and their QR codes point to /Personal-Profile-Portfolio/card/ (moved 2026-10-18).
  for (const [from, to] of [
    ["Personal-Profile-Portfolio/card/", "/namecard/"],
    ["Personal-Profile-Portfolio/card/print/", "/namecard/print/"],
    ["Personal-Profile-Portfolio/", "/"],
    ["Personal-Profile-Portfolio/projects/sonodirect/", "/projects/sonodirect/"],
    ["card/", "/namecard/"],
  ]) {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to.replace(/\//g, "\\/")}$`));
    await expect(page.locator("h1")).toHaveCount(1);
  }
  await page.goto("Personal-Profile-Portfolio/experience/#teep-ntust");
  await expect(page).toHaveURL(/\/education\/#teep-ntust$/);
  const vcf = await request.get("Personal-Profile-Portfolio/devin-ezekiel-purba.vcf");
  expect(await vcf.text()).toContain("BEGIN:VCARD");
});

test("unknown pages show the 404 page", async ({ page }) => {
  const res = await page.goto("no-such-page/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Page not found");
  // A canonical here pointed at /404/, an address that does not exist.
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test("name card links contact routes and shows a scannable QR", async ({ page, request }) => {
  await page.goto("namecard/");
  for (const name of ["Save contact", "Email", "WhatsApp", "LinkedIn", "Instagram", "GitHub", "Website"]) {
    await expect(page.getByRole("link", { name: new RegExp(name) }).first()).toBeVisible();
  }
  await expect(page.locator('a[href^="https://wa.me/62"]')).toHaveCount(1);
  await page.getByRole("button", { name: "Show QR" }).click();
  await expect(page.locator("dialog[open] .qr-box svg")).toBeVisible();
  const qr = await request.get("namecard-qr.svg");
  expect(qr.status()).toBe(200);
  expect(await qr.text()).toContain("<svg");
});
