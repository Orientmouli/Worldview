"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { SearchOverlay } from "@/components/layout/search-overlay";

export function HeaderSearchButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="flex h-10 w-10 items-center justify-center rounded-md hover:bg-surface"
      >
        <Search className="h-5 w-5" />
      </button>
      <SearchOverlay open={open} onClose={() => setOpen(false)} />
    </>
  );
}
