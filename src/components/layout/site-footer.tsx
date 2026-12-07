import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <p className="font-display text-lg text-navy">Veda&apos;s News Hub ✨</p>
        <p className="mt-1 max-w-md text-sm text-muted">
          Understand the World. Beyond the Headlines. 💗 A news and geopolitical learning
          hub made for students.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <Link href="/" className="hover:text-accent">Dashboard</Link>
          <Link href="/news" className="hover:text-accent">World News</Link>
          <Link href="/explorer" className="hover:text-accent">World Explorer</Link>
          <Link href="/history" className="hover:text-accent">History Archive</Link>
          <Link href="/audio" className="hover:text-accent">Audio</Link>
          <Link href="/video" className="hover:text-accent">Video</Link>
        </div>
        <p className="mt-8 text-xs text-muted">
          © 2026 Veda&apos;s News Hub. News content is aggregated from and attributed to its
          original publishers; see each article for its source.
        </p>
      </div>
    </footer>
  );
}
