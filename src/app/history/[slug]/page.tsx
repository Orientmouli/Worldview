import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { SaveButton } from "@/components/save-button";
import { ReadingTracker } from "@/components/reading-tracker";

type Personality = { name: string; role: string; note: string };
type CountryNote = { name: string; note: string };
type Reference = { title: string; url: string };

export default async function HistoricalTopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await auth();

  const topic = await db.historicalTopic.findUnique({
    where: { slug },
    include: {
      events: { orderBy: { eventDate: "asc" } },
      relatedFrom: { include: { toTopic: true } },
      relatedTo: { include: { fromTopic: true } },
    },
  });
  if (!topic) notFound();

  const related = [
    ...topic.relatedFrom.map((r) => r.toTopic),
    ...topic.relatedTo.map((r) => r.fromTopic),
  ];

  const alreadySaved = session?.user?.id
    ? Boolean(await db.savedTopic.findUnique({ where: { userId_topicId: { userId: session.user.id, topicId: topic.id } } }))
    : false;

  const personalities = topic.importantPersonalities as unknown as Personality[];
  const countries = topic.countriesInvolved as unknown as CountryNote[];
  const references = topic.referencesFurtherReading as unknown as Reference[];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <ReadingTracker topicId={topic.id} />

      <p className="text-xs font-semibold uppercase tracking-wide text-accent">{topic.category}</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-navy sm:text-4xl">{topic.title}</h1>
      <p className="mt-3 text-lg text-charcoal">{topic.summary}</p>

      <div className="mt-4">
        <SaveButton topicId={topic.id} initiallySaved={alreadySaved} signedIn={Boolean(session?.user)} />
      </div>

      <Section title="Introduction" body={topic.introduction} />
      <Section title="Historical Background" body={topic.historicalBackground} />
      <Section title="Causes" body={topic.causes} />
      <Section title="Major Developments" body={topic.majorDevelopments} />

      {topic.events.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-navy">Timeline</h2>
          <ol className="mt-4 space-y-4 border-l border-border pl-5">
            {topic.events.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute -left-[1.45rem] top-1 h-2.5 w-2.5 rounded-full bg-accent" />
                <p className="text-xs font-medium text-accent">{format(e.eventDate, "d MMMM yyyy")}</p>
                <p className="font-medium text-navy">{e.title}</p>
                <p className="text-sm text-muted">{e.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {personalities?.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-navy">Important Personalities</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {personalities.map((p) => (
              <div key={p.name} className="rounded-lg border border-border p-4">
                <p className="font-medium text-navy">{p.name}</p>
                <p className="text-xs text-accent">{p.role}</p>
                <p className="mt-1 text-sm text-muted">{p.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {countries?.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-navy">Countries Involved</h2>
          <div className="mt-4 space-y-3">
            {countries.map((c) => (
              <div key={c.name} className="rounded-lg border border-border p-4">
                <p className="font-medium text-navy">{c.name}</p>
                <p className="mt-1 text-sm text-muted">{c.note}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Section title="Political & Economic Consequences" body={topic.politicalEconomicConsequences} />
      <Section title="Present-Day Relevance" body={topic.presentDayRelevance} />

      {references?.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-navy">References & Further Reading</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {references.map((r) => (
              <li key={r.url}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                  {r.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10 border-t border-border pt-6">
          <h2 className="font-display text-xl font-bold text-navy">Related Topics</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/history/${r.slug}`}
                className="rounded-full border border-border px-3 py-1 text-sm hover:border-accent hover:text-accent"
              >
                {r.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-bold text-navy">{title}</h2>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal">{body}</p>
    </section>
  );
}
