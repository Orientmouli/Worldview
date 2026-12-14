// The color themes a user can pick at sign-up/first login (UserProfile.themeColor),
// independent of the light/dark toggle. Keep in sync with the [data-theme="..."]
// blocks in globals.css.
export const THEME_COLORS = [
  { value: "pink", label: "Bubblegum", emoji: "💖", swatch: "#d6256e" },
  { value: "ocean", label: "Ocean", emoji: "🌊", swatch: "#0e7490" },
  { value: "sunset", label: "Sunset", emoji: "🌅", swatch: "#ea580c" },
  { value: "forest", label: "Forest", emoji: "🌿", swatch: "#15803d" },
] as const;

export type ThemeColorValue = (typeof THEME_COLORS)[number]["value"];

export function isThemeColorValue(value: unknown): value is ThemeColorValue {
  return typeof value === "string" && THEME_COLORS.some((t) => t.value === value);
}
