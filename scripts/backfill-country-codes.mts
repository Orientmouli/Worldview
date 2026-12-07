// One-time backfill: tags existing NewsCluster rows (ingested before countryCodes
// existed) using the same matchCountryCodes heuristic the ingestion pipeline now
// runs on every new story, so the Stage 5 map has data without waiting for the
// next scheduled ingestion run.
import { db } from "../src/lib/db";
import { matchCountryCodes } from "../src/lib/countries";

async function main() {
  const clusters = await db.newsCluster.findMany({
    where: { countryCodes: { isEmpty: true } },
    select: { id: true, title: true, summary: true },
  });

  console.log(`Backfilling ${clusters.length} clusters...`);
  let tagged = 0;

  for (const c of clusters) {
    const codes = matchCountryCodes(`${c.title} ${c.summary}`);
    if (codes.length > 0) {
      await db.newsCluster.update({ where: { id: c.id }, data: { countryCodes: codes } });
      tagged++;
    }
  }

  console.log(`Tagged ${tagged}/${clusters.length} clusters with at least one country.`);
  await db.$disconnect();
}

main();
