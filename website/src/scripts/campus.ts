// The campus timeline on Education: month marker, bars and the detail panel.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const index = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7)) - 1;
const PLAY_MS = 85; // 50 months in under five seconds (WCAG 2.2.2)

export function initCampus() {
  const root = document.querySelector<HTMLElement>("[data-campus]");
  if (!root) return;
  const get = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!;
  const rows = [...root.querySelectorAll<HTMLButtonElement>("[data-row]")];
  const scrub = get<HTMLInputElement>("[data-scrub]");
  const panel = get("[data-panel]");
  const play = get<HTMLButtonElement>("[data-play]");
  const steps = [...root.querySelectorAll<HTMLButtonElement>("[data-step]")];
  const first = index(root.dataset.first!);
  const months = Number(root.dataset.months);
  const stacked = matchMedia("(max-width: 959px)");
  const phone = matchMedia("(max-width: 600px)");
  let current = rows[0];
  let timer = 0;

  const setMonth = (i: number) => {
    const n = first + i;
    scrub.value = String(i);
    const live = rows.filter((r) => index(r.dataset.start!) <= n && n <= index(r.dataset.end!));
    rows.forEach((r) => r.classList.toggle("off", !live.includes(r)));
    get("[data-cursor]").style.left = `${((i + 0.5) / months) * 100}%`;
    const name = `${MONTHS[n % 12]} ${Math.floor(n / 12)}`;
    const count = live.length === 1 ? "1 entry" : `${live.length} entries at the same time`;
    const b = document.createElement("b");
    b.textContent = name;
    get("[data-now]").replaceChildren(b, count);
    scrub.setAttribute("aria-valuetext", `${name}, ${count}: ${live.map((r) => r.querySelector(".t")!.textContent).join(", ")}`);
  };

  const stop = () => {
    clearInterval(timer);
    timer = 0;
    play.lastElementChild!.textContent = "Play the years";
  };

  const labels = () =>
    rows.forEach((r) => {
      const t = r.querySelector<HTMLElement>(".t")!;
      const [x, w] = [Number(r.dataset.left), Number(r.dataset.width)].map((v) => (v / 100) * r.clientWidth);
      const tw = t.offsetWidth;
      const inside = !phone.matches && tw <= w;
      t.classList.toggle("in", inside);
      const right = x + w + tw <= r.clientWidth ? x + w : x - tw;
      t.style.left = `${inside ? x : phone.matches ? Math.min(x, r.clientWidth - tw) : right}px`;
    });

  const place = () => {
    if (stacked.matches) {
      if (current.nextElementSibling !== panel) current.after(panel);
    } else if (panel.parentElement !== root) {
      root.append(panel);
    }
  };

  const select = (row: HTMLButtonElement, by: "user" | "load") => {
    const top = row.getBoundingClientRect().top;
    current = row;
    rows.forEach((r) => r.setAttribute("aria-pressed", String(r === row)));
    const entry = document.getElementById(row.dataset.row!);
    const when = document.createElement("p");
    when.className = "when num";
    when.textContent = [...(entry?.querySelector(".when")?.childNodes ?? [])].map((n) => n.textContent?.trim()).filter(Boolean).join(", ");
    const body = get("[data-body]");
    body.replaceChildren(when, ...[...(entry?.querySelector(".what")?.children ?? [])].map((n) => n.cloneNode(true)));
    // In the list the title is an h4 under its lane; here it stands directly under the chart's h2.
    const listed = body.querySelector("h4");
    if (listed) {
      const title = document.createElement("h3");
      title.textContent = listed.textContent;
      listed.replaceWith(title);
    }
    const pic = root.querySelector<HTMLTemplateElement>(`template[data-pic-for="${row.dataset.row}"]`);
    get("[data-pic]").replaceChildren(...(pic ? [pic.content.cloneNode(true)] : []));
    const i = rows.indexOf(row);
    steps[0].disabled = i === 0;
    steps[1].disabled = i === rows.length - 1;
    place();
    // On small screens the whole chart shows first; a tap opens the entry.
    panel.hidden = by === "load" && stacked.matches;
    if (by === "load") return;
    stop();
    setMonth(index(row.dataset.start!) - first);
    get("[data-say]").textContent = `Showing ${row.querySelector(".t")!.textContent}`;
    // The panel moves between rows on small screens; keep the tapped row where it was.
    if (stacked.matches) scrollBy({ top: row.getBoundingClientRect().top - top, behavior: "instant" });
  };

  rows.forEach((r) => r.addEventListener("click", () => select(r, "user")));
  steps.forEach((s) => s.addEventListener("click", () => select(rows[rows.indexOf(current) + Number(s.dataset.step)], "user")));
  scrub.addEventListener("input", () => {
    stop();
    setMonth(Number(scrub.value));
  });
  play.addEventListener("click", () => {
    if (timer) return stop();
    let i = 0;
    setMonth(0);
    play.lastElementChild!.textContent = "Stop";
    timer = window.setInterval(() => (++i >= months || !root.isConnected ? stop() : setMonth(i)), PLAY_MS);
  });

  // Start in the busiest month.
  const load = Array.from({ length: months }, (_, i) => rows.filter((r) => index(r.dataset.start!) <= first + i && first + i <= index(r.dataset.end!)).length);
  select(rows[0], "load");
  setMonth(load.indexOf(Math.max(...load)));
  stacked.addEventListener("change", () => (panel.hidden = false));
  new ResizeObserver(() => {
    place();
    labels();
  }).observe(get("[data-plot]"));
  document.fonts.ready.then(labels);
}
