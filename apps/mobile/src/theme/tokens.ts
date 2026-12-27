/**
 * Design tokens (direction A1) in the phone size. The web keeps them in
 * apps/web/src/app/globals.css; tokens.test.ts checks that both have the same values.
 * This is the only file of the app with raw colors, radii and font sizes.
 */

export const colors = {
  ink: "#111111",
  "ink-2": "#333333",
  muted: "#5c5c5c",
  line: "#d8d8d8",
  surface: "#f3f3f3",
  paper: "#ffffff",
} as const;

/** Placeholders of photos. */
export const photoColors = ["#e8e8e8", "#dfdfdf", "#ececec", "#e3e3e3", "#dcdcdc"] as const;
export const photoCaptionColor = "#4a4a4a";

export const radii = { card: 24, pill: 999 } as const;

export const spacing = { gutter: 20, grid: 14 } as const;

/** Smallest size of a control for a finger. */
export const TOUCH_SIZE = 44;

export const fonts = {
  heading: "PlayfairDisplay_500Medium",
  logo: "PlayfairDisplay_600SemiBold",
  text: "SourceSans3_400Regular",
  semibold: "SourceSans3_600SemiBold",
  bold: "SourceSans3_700Bold",
} as const;

/** `lineHeight` and `letterSpacing` are multiples of the size, as in the web tokens. */
export const typeScale = {
  logo: { size: 33, lineHeight: 1.1 },
  section: { size: 30, lineHeight: 1.15 },
  "card-title": { size: 19, lineHeight: 1.35 },
  body: { size: 16, lineHeight: 1.5 },
  small: { size: 14, lineHeight: 1.5 },
  label: { size: 12, lineHeight: 1.4, letterSpacing: 0.12 },
  button: { size: 14, lineHeight: 1.2, letterSpacing: 0.08 },
} as const;
