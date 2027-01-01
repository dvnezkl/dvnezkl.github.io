interface Window {
  /** Runs `start` once per page view. Defined inline in `layouts/Base.astro`. */
  onPage(start: () => void): void;
}
