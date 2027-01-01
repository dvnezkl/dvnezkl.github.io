// Behaviour shared by every page: theme toggle, mobile menu, header state
// and toast messages. Runs once per page view (`onPage` in Base.astro).

let pageListeners: AbortController | undefined;

export function toast(message: string) {
  const el = document.querySelector<HTMLElement>("[data-toast]");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout(Number(el.dataset.timer));
  el.dataset.timer = String(window.setTimeout(() => el.classList.remove("show"), 2200));
}

/** Choosing the theme the device already uses clears the saved choice, so the site follows the device again. */
export function toggleTheme() {
  const device = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    if (next === device) localStorage.removeItem("theme");
    else localStorage.setItem("theme", next);
  } catch {
    /* storage blocked: the choice lasts for this page view only */
  }
  updateThemeLabel();
  document.dispatchEvent(new CustomEvent("themechange"));
}

function updateThemeLabel() {
  const dark = document.documentElement.dataset.theme === "dark";
  document.querySelectorAll("[data-theme-toggle]").forEach((b) => b.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme"));
}

export function initShell() {
  // Listeners on window/document are dropped when the next page loads.
  pageListeners?.abort();
  pageListeners = new AbortController();
  const { signal } = pageListeners;

  updateThemeLabel();
  document.addEventListener("themechange", updateThemeLabel, { signal });
  document.querySelectorAll("[data-theme-toggle]").forEach((b) => b.addEventListener("click", toggleTheme));

  // Mobile menu
  const menuBtn = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
  const nav = document.querySelector<HTMLElement>("[data-nav]");
  if (menuBtn && nav) {
    const setOpen = (open: boolean) => {
      menuBtn.setAttribute("aria-expanded", String(open));
      nav.toggleAttribute("data-open", open);
    };
    menuBtn.addEventListener("click", () => setOpen(menuBtn.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => {
      if ((e.target as HTMLElement).closest("a")) setOpen(false);
    });
    // Close the menu when keyboard focus moves past it, so the open panel never covers
    // the element that has focus (WCAG 2.4.11). Focus leaving to the browser keeps it open.
    const region = menuBtn.closest("nav") ?? nav;
    region.addEventListener("focusout", (e) => {
      const next = e.relatedTarget as Node | null;
      if (next && !region.contains(next)) setOpen(false);
    });
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          menuBtn.focus();
        }
      },
      { signal },
    );
  }

  // Header border once the page is scrolled
  const header = document.querySelector<HTMLElement>("[data-header]");
  if (header) {
    const onScroll = () => header.toggleAttribute("data-scrolled", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true, signal });
  }
}
