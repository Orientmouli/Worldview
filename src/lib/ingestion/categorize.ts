// Keyword-based heuristic tagging. This is intentionally simple (no paid NLP/ML
// service) — it's good enough to sort articles into dashboard sections, but it's
// a heuristic, not a verified classification, and is documented as such.

const REGION_KEYWORDS: Record<string, string[]> = {
  ASIA: [
    "china", "japan", "india", "pakistan", "bangladesh", "korea", "taiwan",
    "indonesia", "vietnam", "philippines", "thailand", "myanmar", "afghanistan",
    "sri lanka", "nepal", "malaysia", "singapore", "mongolia", "kazakhstan",
  ],
  EUROPE: [
    "european union", "eu ", "germany", "france", "uk", "britain", "spain", "italy",
    "russia", "ukraine", "poland", "netherlands", "sweden", "norway", "finland",
    "greece", "portugal", "belgium", "switzerland", "austria", "nato",
  ],
  NORTH_AMERICA: ["united states", "u.s.", "usa", "canada", "mexico", "washington"],
  SOUTH_AMERICA: [
    "brazil", "argentina", "chile", "colombia", "venezuela", "peru", "ecuador", "bolivia",
  ],
  AFRICA: [
    "nigeria", "egypt", "south africa", "kenya", "ethiopia", "sudan", "congo",
    "morocco", "algeria", "libya", "somalia", "ghana", "african union",
  ],
  MIDDLE_EAST: [
    "israel", "palestin", "gaza", "iran", "iraq", "syria", "lebanon", "saudi arabia",
    "yemen", "turkey", "jordan", "qatar", "uae", "united arab emirates",
  ],
  OCEANIA: ["australia", "new zealand", "fiji", "papua new guinea"],
};

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  conflict: ["war", "strike", "attack", "military", "ceasefire", "troops", "offensive"],
  diplomacy: ["summit", "treaty", "talks", "negotiat", "diplomat", "accord", "sanction"],
  politics: ["election", "president", "prime minister", "parliament", "government", "vote"],
  economy: ["trade", "tariff", "economy", "inflation", "market", "imf", "world bank"],
  climate: ["climate", "flood", "drought", "emissions", "cop2", "disaster"],
  humanRights: ["refugee", "human rights", "protest", "crackdown", "humanitarian"],
};

export type RegionTag =
  | "ASIA"
  | "EUROPE"
  | "NORTH_AMERICA"
  | "SOUTH_AMERICA"
  | "AFRICA"
  | "MIDDLE_EAST"
  | "OCEANIA"
  | "GLOBAL";

export function classifyRegion(text: string): RegionTag {
  const lower = text.toLowerCase();
  for (const [region, keywords] of Object.entries(REGION_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k))) return region as RegionTag;
  }
  return "GLOBAL";
}

export function classifyCategory(text: string): string {
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k))) return category;
  }
  return "general";
}
