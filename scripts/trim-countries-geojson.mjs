// One-time build helper: trims the raw Natural Earth 110m countries GeoJSON down to
// only the properties the map/profile features need, and rounds coordinate precision
// (110m-scale data doesn't need more than ~3 decimal places) to shrink the bundle size
// shipped to the browser.
import fs from "node:fs";

const SRC = "data-sources/ne_110m_countries.geojson";
const OUT = "public/data/countries.geojson";
const PRECISION = 3;

function round(n) {
  return Math.round(n * 10 ** PRECISION) / 10 ** PRECISION;
}

function roundCoords(coords) {
  if (typeof coords[0] === "number") return coords.map(round);
  return coords.map(roundCoords);
}

const raw = JSON.parse(fs.readFileSync(SRC, "utf8"));

const trimmed = {
  type: "FeatureCollection",
  features: raw.features.map((f) => ({
    type: "Feature",
    properties: {
      name: f.properties.NAME,
      iso_a2: f.properties.ISO_A2 === "-99" ? f.properties.ISO_A2_EH : f.properties.ISO_A2,
      iso_a3: f.properties.ISO_A3,
      continent: f.properties.CONTINENT,
      subregion: f.properties.SUBREGION,
      pop_est: f.properties.POP_EST,
    },
    geometry: {
      type: f.geometry.type,
      coordinates: roundCoords(f.geometry.coordinates),
    },
  })),
};

fs.writeFileSync(OUT, JSON.stringify(trimmed));
console.log(`Wrote ${OUT}: ${trimmed.features.length} features, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
