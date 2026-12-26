// Filter chips for lists ([data-filterable]). Used on Projects.

function initFilters() {
  document.querySelectorAll<HTMLElement>("[data-filterable]").forEach((root) => {
    const chips = [...root.querySelectorAll<HTMLButtonElement>("[data-filter]")];
    const items = [...root.querySelectorAll<HTMLElement>("[data-kind]")];
    const shown = root.querySelector<HTMLElement>("[data-shown]");
    const apply = (key: string) => {
      let n = 0;
      items.forEach((el) => {
        // data-kind may list several keys ("energy ai"); an item matches any of them.
        const on = key === "all" || (el.dataset.kind ?? "").split(" ").includes(key);
        el.hidden = !on;
        if (on) n++;
      });
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === key)));
      root.dispatchEvent(new CustomEvent("filterchange", { detail: key }));
      if (shown) shown.textContent = `Showing ${n} of ${items.length}`;
    };
    chips.forEach((c) => c.addEventListener("click", () => apply(c.dataset.filter || "all")));
  });
}

/** Run the filters once per page view. */
export function initFilterablePage() {
  if (document.body.dataset.filtersReady) return;
  document.body.dataset.filtersReady = "true";
  initFilters();
}
