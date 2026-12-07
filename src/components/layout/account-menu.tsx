"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";
import { User } from "lucide-react";

export function AccountMenu({ name }: { name: string | null | undefined }) {
  const [open, setOpen] = useState(false);

  if (!name) {
    return (
      <Link
        href="/login"
        className="inline-flex h-8 items-center justify-center rounded-md bg-accent px-3 text-sm font-medium text-white hover:opacity-90"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-full bg-navy text-background"
        aria-label="Account menu"
      >
        <User className="h-5 w-5" />
      </button>
      {open && (
        <div
          className="absolute right-0 mt-2 w-48 rounded-md border border-border bg-surface p-1 shadow-md"
          onMouseLeave={() => setOpen(false)}
        >
          <p className="truncate px-3 py-2 text-sm text-muted">{name}</p>
          <Link href="/account" className="block rounded px-3 py-2 text-sm hover:bg-background">
            Saved & reading history
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="block w-full rounded px-3 py-2 text-left text-sm hover:bg-background"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
