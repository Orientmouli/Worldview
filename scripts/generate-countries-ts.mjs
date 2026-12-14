// Generates src/lib/countries-data.ts from the trimmed Natural Earth countries.geojson —
// a flat {code, name} list used both by the map (for labels) and by the ingestion-time
// country tagger (for name matching). Common news-text nicknames that don't match the
// official Natural Earth name are added by hand below.
import fs from "node:fs";

const data = JSON.parse(fs.readFileSync("public/data/countries.geojson", "utf8"));

// Demonym/adjective forms are included as aliases too — news text very often says
// "Iranian officials" or "Russian troops" rather than "Iran" or "Russia," and the
// matcher's word-boundary check means the noun form alone misses those mentions.
const ALIASES = {
  US: ["United States of America", "U.S.", "USA", "U.S.A.", "America", "American", "Americans"],
  GB: ["United Kingdom", "UK", "U.K.", "Britain", "British", "Briton", "Britons"],
  AE: ["UAE", "United Arab Emirates", "Emirati"],
  KR: ["South Korea", "South Korean", "South Koreans"],
  KP: ["North Korea", "North Korean", "North Koreans"],
  CD: ["DR Congo", "Democratic Republic of Congo", "DRC", "Congolese"],
  CZ: ["Czech Republic", "Czech"],
  RU: ["Russian Federation", "Russian", "Russians"],
  CI: ["Ivory Coast", "Ivorian"],
  TW: ["Taiwan", "Taiwanese"],
  PS: ["Palestine", "Palestinian", "Palestinians"],
  MK: ["North Macedonia", "Macedonian"],
  SZ: ["Eswatini", "Swaziland"],
  BA: ["Bosnia", "Bosnia and Herzegovina", "Bosnian"],
  LA: ["Laos", "Laotian"],
  SY: ["Syria", "Syrian", "Syrians"],
  VN: ["Vietnam", "Vietnamese"],
  BN: ["Brunei", "Bruneian"],
  VA: ["Vatican"],
  MM: ["Myanmar", "Burma", "Burmese"],
  CN: ["China", "Chinese"],
  IN: ["India", "Indian", "Indians"],
  PK: ["Pakistan", "Pakistani", "Pakistanis"],
  BD: ["Bangladesh", "Bangladeshi"],
  LK: ["Sri Lanka", "Sri Lankan"],
  NP: ["Nepal", "Nepali", "Nepalese"],
  AF: ["Afghanistan", "Afghan", "Afghans"],
  IR: ["Iran", "Iranian", "Iranians"],
  IQ: ["Iraq", "Iraqi", "Iraqis"],
  IL: ["Israel", "Israeli", "Israelis"],
  SA: ["Saudi Arabia", "Saudi", "Saudis"],
  TR: ["Turkey", "Turkish", "Turk", "Turks"],
  EG: ["Egypt", "Egyptian", "Egyptians"],
  YE: ["Yemen", "Yemeni"],
  LB: ["Lebanon", "Lebanese"],
  JO: ["Jordan", "Jordanian"],
  QA: ["Qatar", "Qatari"],
  KW: ["Kuwait", "Kuwaiti"],
  OM: ["Oman", "Omani"],
  FR: ["France", "French"],
  DE: ["Germany", "German", "Germans"],
  IT: ["Italy", "Italian", "Italians"],
  ES: ["Spain", "Spanish", "Spaniard"],
  PT: ["Portugal", "Portuguese"],
  NL: ["Netherlands", "Dutch"],
  BE: ["Belgium", "Belgian"],
  CH: ["Switzerland", "Swiss"],
  AT: ["Austria", "Austrian"],
  SE: ["Sweden", "Swedish", "Swede"],
  NO: ["Norway", "Norwegian"],
  DK: ["Denmark", "Danish", "Dane"],
  FI: ["Finland", "Finnish", "Finn"],
  GR: ["Greece", "Greek", "Greeks"],
  IE: ["Ireland", "Irish"],
  PL: ["Poland", "Polish", "Pole", "Poles"],
  UA: ["Ukraine", "Ukrainian", "Ukrainians"],
  BY: ["Belarus", "Belarusian"],
  RO: ["Romania", "Romanian"],
  HU: ["Hungary", "Hungarian"],
  BG: ["Bulgaria", "Bulgarian"],
  RS: ["Serbia", "Serbian"],
  HR: ["Croatia", "Croatian"],
  SK: ["Slovakia", "Slovak"],
  SI: ["Slovenia", "Slovenian", "Slovene"],
  LT: ["Lithuania", "Lithuanian"],
  LV: ["Latvia", "Latvian"],
  EE: ["Estonia", "Estonian"],
  AM: ["Armenia", "Armenian"],
  AZ: ["Azerbaijan", "Azerbaijani"],
  GE: ["Georgia", "Georgian"],
  KZ: ["Kazakhstan", "Kazakh"],
  UZ: ["Uzbekistan", "Uzbek"],
  MN: ["Mongolia", "Mongolian"],
  TH: ["Thailand", "Thai"],
  MY: ["Malaysia", "Malaysian"],
  SG: ["Singapore", "Singaporean"],
  ID: ["Indonesia", "Indonesian"],
  PH: ["Philippines", "Filipino", "Filipinos"],
  JP: ["Japan", "Japanese"],
  AU: ["Australia", "Australian", "Australians"],
  NZ: ["New Zealand"],
  BR: ["Brazil", "Brazilian", "Brazilians"],
  MX: ["Mexico", "Mexican", "Mexicans"],
  CA: ["Canada", "Canadian", "Canadians"],
  AR: ["Argentina", "Argentine", "Argentinian"],
  CL: ["Chile", "Chilean"],
  CO: ["Colombia", "Colombian"],
  PE: ["Peru", "Peruvian"],
  VE: ["Venezuela", "Venezuelan"],
  CU: ["Cuba", "Cuban"],
  KE: ["Kenya", "Kenyan"],
  ET: ["Ethiopia", "Ethiopian"],
  NG: ["Nigeria", "Nigerian", "Nigerians"],
  ZA: ["South Africa", "South African"],
  SD: ["Sudan", "Sudanese"],
  SS: ["South Sudan", "South Sudanese"],
  SO: ["Somalia", "Somali"],
  LY: ["Libya", "Libyan"],
  MA: ["Morocco", "Moroccan"],
  DZ: ["Algeria", "Algerian"],
  TN: ["Tunisia", "Tunisian"],
  GH: ["Ghana", "Ghanaian"],
  UG: ["Uganda", "Ugandan"],
  TZ: ["Tanzania", "Tanzanian"],
  ZW: ["Zimbabwe", "Zimbabwean"],
};

// A handful of Natural Earth NAME values are longer than this app's compact grid/list
// UI comfortably fits — shorten just those, keep everything else as Natural Earth has it.
const DISPLAY_NAME_OVERRIDES = {
  US: "United States",
};

const list = data.features
  .filter((f) => f.properties.iso_a2 && f.properties.iso_a2 !== "-99")
  .map((f) => ({
    code: f.properties.iso_a2,
    name: DISPLAY_NAME_OVERRIDES[f.properties.iso_a2] ?? f.properties.name,
    aliases: ALIASES[f.properties.iso_a2] ?? [],
    continent: f.properties.continent,
    subregion: f.properties.subregion,
    popEst: f.properties.pop_est ?? null,
  }))
  .sort((a, b) => a.name.localeCompare(b.name));

const out = `// Generated by scripts/generate-countries-ts.mjs from public/data/countries.geojson.
// Re-run the script if the GeoJSON source changes; do not hand-edit the COUNTRIES array
// (the ALIASES map in the generator script is the place to add a news-text nickname).

export type CountryEntry = {
  code: string;
  name: string;
  aliases: string[];
  continent: string;
  subregion: string;
  popEst: number | null;
};

export const COUNTRIES: CountryEntry[] = ${JSON.stringify(list, null, 2)};
`;

fs.writeFileSync("src/lib/countries-data.ts", out);
console.log(`Wrote src/lib/countries-data.ts: ${list.length} countries`);
