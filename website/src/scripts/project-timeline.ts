// The project timeline on Projects: tiles by year, the project shown below, and the page's field filter.

export function initProjectTimeline() {
  const root = document.querySelector<HTMLElement>("[data-projects]");
  if (!root) return;
  const tiles = [...root.querySelectorAll<HTMLButtonElement>("[data-tile]")];
  const rail = root.querySelector<HTMLElement>("[data-rail]")!;
  const say = root.querySelector<HTMLElement>("[data-say]")!;
  const current = () => tiles.find((t) => t.getAttribute("aria-pressed") === "true")!;

  const centre = (tile: HTMLElement, behavior: ScrollBehavior) => {
    const [t, r] = [tile.getBoundingClientRect(), rail.getBoundingClientRect()];
    rail.scrollTo({ left: rail.scrollLeft + t.left - r.left - (r.width - t.width) / 2, behavior });
  };
  const show = (tile: HTMLButtonElement) => {
    root.dataset.live = "";
    tiles.forEach((t) => t.setAttribute("aria-pressed", String(t === tile)));
    root.querySelectorAll<HTMLElement>("[data-stage]").forEach((s) => (s.hidden = s.dataset.stage !== tile.dataset.tile));
    say.textContent = `Showing ${tile.textContent?.trim()}`;
    centre(tile, matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
  };
  const go = (step: number) => {
    const on = tiles.filter((t) => !t.disabled);
    const next = on[(on.indexOf(current()) + step + on.length) % on.length];
    show(next);
    return next;
  };

  tiles.forEach((t) => t.addEventListener("click", () => show(t)));
  rail.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    go(step).focus({ preventScroll: true });
  });
  root.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-go], [data-zoom]");
    if (!b) return;
    if (b.dataset.go) {
      go(Number(b.dataset.go));
      // The pressed button is now hidden with its project; hand focus to the same button of the new one.
      root.querySelector<HTMLElement>(`[data-stage]:not([hidden]) [data-go="${b.dataset.go}"]`)?.focus({ preventScroll: true });
    } else {
      const big = b.previousElementSibling!.toggleAttribute("data-big");
      b.setAttribute("aria-pressed", String(big));
    }
  });
  root.closest("[data-filterable]")?.addEventListener("filterchange", (e) => {
    const key = (e as CustomEvent<string>).detail;
    tiles.forEach((t) => (t.disabled = key !== "all" && !t.dataset.keys!.split(" ").includes(key)));
    if (current().disabled) show(tiles.find((t) => !t.disabled)!);
  });
  centre(current(), "instant");
}
