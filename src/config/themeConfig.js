export const SECTION_THEMES = {
  "main-01": {
    bgOuter: "#14040a",
    bgInner: "#260912",
    accent: "#ff4d6d",
    secondary: "#f59e0b",
    fairyGlow: "#ff6b6b",
  },
  "main-02": {
    bgOuter: "#09030b",
    bgInner: "#1e0a1a",
    accent: "#ff7eb3",
    secondary: "#ffd700",
    fairyGlow: "#ffd700",
  },
  "main-03": {
    bgOuter: "#08071b",
    bgInner: "#181136",
    accent: "#ff7eb3",
    secondary: "#67e8f9",
    fairyGlow: "#ffd700",
  },
  "main-04": {
    bgOuter: "#0c0618",
    bgInner: "#1f0f3a",
    accent: "#c084fc",
    secondary: "#ffd700",
    fairyGlow: "#d8b4fe",
  },
  "main-05": {
    bgOuter: "#180610",
    bgInner: "#2f0e1f",
    accent: "#fda4af",
    secondary: "#fbbf24",
    fairyGlow: "#fde68a",
  },
  "main-06": {
    bgOuter: "#0d071c",
    bgInner: "#260c33",
    accent: "#f472b6",
    secondary: "#38bdf8",
    fairyGlow: "#f9a8d4",
  },
  "main-07": {
    bgOuter: "#050917",
    bgInner: "#0f1f42",
    accent: "#7dd3fc",
    secondary: "#fde047",
    fairyGlow: "#bae6fd",
  },
  "main-08": {
    bgOuter: "#080408",
    bgInner: "#220914",
    accent: "#fb7185",
    secondary: "#f59e0b",
    fairyGlow: "#fbbf24",
  },
  "main-09": {
    bgOuter: "#120c0a",
    bgInner: "#281a14",
    accent: "#f9a8d4",
    secondary: "#fde68a",
    fairyGlow: "#fcd34d",
  },
  "main-10": {
    bgOuter: "#140614",
    bgInner: "#2e0d24",
    accent: "#fb923c",
    secondary: "#f472b6",
    fairyGlow: "#fdba74",
  },
  "main-11": {
    bgOuter: "#0d0905",
    bgInner: "#261a08",
    accent: "#ffe066",
    secondary: "#ff9ecd",
    fairyGlow: "#fef08a",
  },
  explore: {
    bgOuter: "#090514",
    bgInner: "#1e0c2b",
    accent: "#ff7eb3",
    secondary: "#ffd700",
    fairyGlow: "#ffd700",
  },
  "explore-cat1": {
    bgOuter: "#12061c",
    bgInner: "#280c2c",
    accent: "#f472b6",
    secondary: "#fbbf24",
    fairyGlow: "#f9a8d4",
  },
  "explore-cat2": {
    bgOuter: "#080614",
    bgInner: "#160d2b",
    accent: "#f472b6",
    secondary: "#38bdf8",
    fairyGlow: "#7dd3fc",
  },
  "explore-cat3": {
    bgOuter: "#0b0518",
    bgInner: "#200a2d",
    accent: "#fb7185",
    secondary: "#fde047",
    fairyGlow: "#fda4af",
  },
  "explore-cat4": {
    bgOuter: "#060916",
    bgInner: "#180b29",
    accent: "#c084fc",
    secondary: "#38bdf8",
    fairyGlow: "#fde047",
  },
  "explore-cat5": {
    bgOuter: "#0b0515",
    bgInner: "#220b24",
    accent: "#f472b6",
    secondary: "#fde047",
    fairyGlow: "#fcd34d",
  },
  "explore-cat6": {
    bgOuter: "#0e0807",
    bgInner: "#26150c",
    accent: "#ffe066",
    secondary: "#ff7eb3",
    fairyGlow: "#fef08a",
  },
};

export function getSectionTheme(sectionId) {
  return SECTION_THEMES[sectionId] || SECTION_THEMES["main-02"];
}

export function getThemeCssVariables(theme) {
  return {
    "--theme-bg-outer": theme.bgOuter,
    "--theme-bg-inner": theme.bgInner,
    "--theme-accent": theme.accent,
    "--theme-secondary": theme.secondary,
    "--theme-fairy-glow": theme.fairyGlow,
  };
}
