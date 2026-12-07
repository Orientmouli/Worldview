import { COUNTRIES, type CountryEntry } from "./countries-data";

export type { CountryEntry };
export { COUNTRIES };

const BY_CODE = new Map(COUNTRIES.map((c) => [c.code, c]));

export function getCountry(code: string): CountryEntry | undefined {
  return BY_CODE.get(code.toUpperCase());
}

// ISO alpha-2 -> flag emoji via the regional indicator symbol trick (each letter
// maps to a Unicode "regional indicator" codepoint; no image/service needed).
export function flagEmoji(code: string): string {
  const upper = code.toUpperCase();
  if (upper.length !== 2) return "🏳️";
  const base = 0x1f1e6;
  return [...upper].map((c) => String.fromCodePoint(base + (c.charCodeAt(0) - 65))).join("");
}

// Longest name/alias first, so e.g. "Guinea-Bissau" is claimed before the
// shorter "Guinea" gets a chance to match the same span of text.
const MATCHERS = COUNTRIES.flatMap((c) => [c.name, ...c.aliases].map((label) => ({ code: c.code, label })))
  .sort((a, b) => b.label.length - a.label.length)
  .map(({ code, label }) => ({
    code,
    // Lookaround on alphanumerics rather than \b, since \b fails to find a boundary
    // right after punctuation like the trailing period in the alias "U.S."
    // (both the "." and the following "," are non-word, so \b never matches there).
    regex: new RegExp(
      `(?<![A-Za-z0-9])${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![A-Za-z0-9])`,
      "i"
    ),
  }));

// Keyword-based heuristic (same "no paid NLP service" approach as
// classifyRegion/classifyCategory) — tags which countries a story is about by
// matching country names/nicknames in its text, longest match first so a
// matched span can't also be claimed by a shorter overlapping name.
export function matchCountryCodes(text: string): string[] {
  let working = text;
  const codes: string[] = [];

  for (const { code, regex } of MATCHERS) {
    if (regex.test(working)) {
      codes.push(code);
      working = working.replace(regex, (m) => " ".repeat(m.length));
    }
  }

  return [...new Set(codes)];
}
