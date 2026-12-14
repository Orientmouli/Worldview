// Backfill: (re-)tags NewsCluster rows using the current matchCountryCodes heuristic
// (lib/countries.ts) — the same one the ingestion pipeline runs on every new story.
// Re-run this any time the matcher's alias/demonym list grows, since it merges newly
// matched codes into whatever a cluster already has rather than only filling blanks.
import { db } from "../src/lib/db";
import { matchCountryCodes } from "../src/lib/countries";

async function main() {
  const clusters = await db.newsCluster.findMany({
    select: { id: true, title: true, summary: true, countryCodes: true },
  });

  console.log(`Checking ${clusters.length} clusters...`);
  let updated = 0;
  let totalTagged = 0;

  for (const c of clusters) {
    const matched = matchCountryCodes(`${c.title} ${c.summary}`);
    const merged = Array.from(new Set([...c.countryCodes, ...matched]));
    if (merged.length > c.countryCodes.length) {
      await db.newsCluster.update({ where: { id: c.id }, data: { countryCodes: merged } });
      updated++;
    }
    if (merged.length > 0) totalTagged++;
  }

  console.log(`Updated ${updated} clusters with new codes. ${totalTagged}/${clusters.length} now have at least one country tagged.`);
  await db.$disconnect();
}

main();
