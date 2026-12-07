import Link from "next/link";
import { Sparkles } from "lucide-react";
import { auth } from "@/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { AccountMenu } from "@/components/layout/account-menu";
import { NotificationBell } from "@/components/layout/notification-bell";
import { HeaderSearchButton } from "@/components/layout/header-search-button";
import { MobileNav } from "@/components/layout/mobile-nav";

const navLinks = [
  { href: "/", label: "Dashboard" },
  { href: "/news", label: "World News" },
  { href: "/history", label: "History Archive" },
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
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-charcoal hover:text-accent"
            >
              {link.label}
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
