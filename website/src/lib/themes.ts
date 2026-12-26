// Project themes: the filter chips on Projects and the label on each project page.
// Client and academic projects share them.
export const THEMES = ["controllers", "machines", "grid", "ai", "iot"] as const;
export type Theme = (typeof THEMES)[number];

export const CATEGORY_LABEL: Record<Theme, string> = {
  controllers: "Plant controllers",
  machines: "Machine models",
  grid: "Grid studies",
  ai: "AI",
  iot: "IoT",
};
