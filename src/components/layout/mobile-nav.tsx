"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";

export function MobileNav({
  navLinks,
  userName,
}: {
  navLinks: { href: string; label: string }[];
  userName: string | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-surface"
      >
        <Menu className="h-5 w-5" />
      </button>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-50 bg-background"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "tween", duration: 0.2 }}
              >
                <div className="flex h-16 items-center justify-end px-4">
                  <button onClick={() => setOpen(false)} aria-label="Close menu">
                    <X className="h-6 w-6" />
                  </button>
                </div>
                <nav className="flex flex-col gap-1 px-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="border-b border-border py-4 font-display text-xl text-navy"
                    >
                      {link.label}
                    </Link>
                  ))}
                  {userName ? (
                    <button
                      onClick={() => signOut({ callbackUrl: "/" })}
                      className="py-4 text-left text-sm text-muted"
                    >
                      Sign out ({userName})
                    </button>
                  ) : (
                    <Link href="/login" onClick={() => setOpen(false)} className="py-4 text-sm text-accent">
                      Sign in
                    </Link>
                  )}
                </nav>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
