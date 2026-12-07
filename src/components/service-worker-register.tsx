"use client";

import { useEffect } from "react";

// Registers the PWA service worker (public/sw.js) for offline support and Web
// Push notifications. Runs once per app load; a no-op on browsers without
// service worker support.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  return null;
}
