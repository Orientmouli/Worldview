import Link from "next/link";
import { Sparkles, Headphones, Clapperboard } from "lucide-react";
import { auth } from "@/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu } from "@/components/layout/account-menu";
import { NotificationBell } from "@/components/layout/notification-bell";
import { HeaderSearchButton } from "@/components/layout/header-search-button";
import { MobileNav } from "@/components/layout/mobile-nav";

const navLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/news", label: "World News" },
  { href: "/explorer", label: "World Explorer" },
  { href: "/history", label: "History Archive" },
  { href: "/quiz", label: "Daily Quiz" },
  { href: "/audio", label: "Audio" },
  { href: "/video", label: "Video" },
];

const featureTabs = [
  { href: "/audio", label: "Audio", icon: Headphones },
  { href: "/video", label: "Video", icon: Clapperboard },
];

export async function SiteHeader() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-accent" />
          <span className="font-display text-xl font-bold text-navy">Veda&apos;s News Hub</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks
            .filter((link) => link.href !== "/audio" && link.href !== "/video")
            .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-charcoal hover:text-accent"
              >
                {link.label}
              </Link>
            ))}

          {featureTabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-4 py-1.5 text-sm font-semibold text-accent hover:bg-accent hover:text-white"
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <HeaderSearchButton />
          <ThemeToggle />
          {session?.user && (
            <div className="hidden sm:block">
              <NotificationBell />
            </div>
          )}
          <div className="hidden sm:block">
            <AccountMenu name={session?.user?.name ?? session?.user?.email} />
          </div>
          <MobileNav navLinks={navLinks} userName={session?.user?.name ?? session?.user?.email ?? null} />
        </div>
      </div>
    </header>
  );
}
