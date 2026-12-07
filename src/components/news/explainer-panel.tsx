"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";

type ReadingLevel = "simple" | "standard" | "deep";

const LEVELS: { value: ReadingLevel; label: string; emoji: string }[] = [
  { value: "simple", label: "Simple", emoji: "🌱" },
  { value: "standard", label: "Standard", emoji: "📘" },
  { value: "deep", label: "Deep dive", emoji: "🔬" },
];

type Sections = {
  latestDevelopment: string;
  understandingSubject: string;
  historicalBackground: string;
  countriesInvolved: string;
  importantPersonalities: string;
  previousDevelopments: string;
  whatHappensNext: string;
  keyTerminology: string;
  uncertaintyNote: string;
};

type Citation = { id: string; title: string; sourceName: string; url: string | null; type: string };

const CITATION_LABELS: Record<string, string> = {
  VERIFIED_FACT: "Verified fact",
  OFFICIAL_STATEMENT: "Official statement",
  INDEPENDENT_REPORTING: "Independent reporting",
  DISPUTED_CLAIM: "Disputed claim",
  EXPERT_OPINION: "Expert opinion",
  AI_ANALYSIS: "AI analysis",
};

const SECTION_ORDER: { key: keyof Sections; label: string }[] = [
  { key: "latestDevelopment", label: "The Latest Development" },
  { key: "understandingSubject", label: "Understanding the Subject" },
  { key: "historicalBackground", label: "Historical Background" },
  { key: "countriesInvolved", label: "Countries Involved" },
  { key: "importantPersonalities", label: "Important Personalities" },
  { key: "previousDevelopments", label: "Previous Developments" },
  { key: "keyTerminology", label: "Key Terminology" },
];

export function ExplainerPanel({ clusterId }: { clusterId: string }) {
  const [level, setLevel] = useState<ReadingLevel>("standard");
  const [sections, setSections] = useState<Sections | null>(null);
  const [citations, setCitations] = useState<Citation[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/explainer/${clusterId}?level=${level}`)
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (!data.ok) {
          setError(data.error ?? "Could not generate an explainer for this story.");
        } else {
          setError(null);
          setSections(data.explanation.sections);
          setCitations(data.explanation.citations);
        }
      })
      .catch(() => active && setError("Could not reach the explainer service."))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [clusterId, level]);

  const levelToggle = (
    <div className="mb-6 inline-flex gap-1 rounded-full border-2 border-border bg-surface p-1">
      {LEVELS.map((l) => (
        <button
          key={l.value}
          onClick={() => setLevel(l.value)}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
            level === l.value ? "bg-accent text-white" : "text-charcoal hover:bg-background"
          }`}
        >
          {l.emoji} {l.label}
        </button>
      ))}
    </div>
  );

  if (loading) {
    return (
      <div>
        {levelToggle}
        <div className="space-y-3 rounded-lg border border-border bg-surface p-6">
          <div className="h-4 w-1/3 animate-pulse rounded bg-background" />
          <div className="h-3 w-full animate-pulse rounded bg-background" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-background" />
          <p className="pt-2 text-xs text-muted">Generating background briefing for this story…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {levelToggle}
        <div className="flex items-start gap-3 rounded-lg border border-accent/30 bg-accent-light p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 text-accent" />
          <div>
            <p className="text-sm font-medium text-accent">Explainer unavailable</p>
            <p className="text-sm text-charcoal">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!sections) return null;

  return (
    <div className="space-y-8">
      {levelToggle}
      {SECTION_ORDER.map(({ key, label }) => (
        <section key={key}>
          <h3 className="font-display text-xl font-bold text-navy">{label}</h3>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal">{sections[key]}</p>
        </section>
      ))}

      <section>
        <h3 className="font-display text-xl font-bold text-navy">What Happens Next?</h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-accent">
          Analysis — not confirmed fact
        </p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal">{sections.whatHappensNext}</p>
      </section>

      {sections.uncertaintyNote && (
        <section className="rounded-lg border border-border bg-background p-4">
          <h4 className="text-sm font-semibold text-navy">What isn&rsquo;t yet established</h4>
          <p className="mt-1 text-sm text-muted">{sections.uncertaintyNote}</p>
        </section>
      )}

      {citations.length > 0 && (
        <section>
          <h3 className="font-display text-xl font-bold text-navy">Source Library</h3>
          <ul className="mt-3 space-y-2">
            {citations.map((c) => (
              <li key={c.id} className="rounded-md border border-border p-3">
                <span className="mr-2 rounded bg-background px-2 py-0.5 text-xs font-medium text-muted">
                  {CITATION_LABELS[c.type] ?? c.type}
                </span>
                {c.url ? (
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-sm text-accent hover:underline">
                    {c.title}
                  </a>
                ) : (
                  <span className="text-sm text-charcoal">{c.title}</span>
                )}
                <span className="ml-1 text-xs text-muted">— {c.sourceName}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
