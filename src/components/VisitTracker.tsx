import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

// Fire-and-forget page-visit tracker.
// Sends one visit per pathname per session (using sessionStorage to dedupe).
// Called from the root route so it runs for every visitor (auth + public).
export function VisitTracker() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const key = "bloom.visit.sent";
      const seen = new Set<string>(
        (sessionStorage.getItem(key) ?? "").split("|").filter(Boolean),
      );
      if (seen.has(pathname)) return;
      seen.add(pathname);
      sessionStorage.setItem(key, Array.from(seen).join("|"));
    } catch {
      /* ignore */
    }
    // Best-effort POST; never blocks UI.
    void fetch("/api/public/track-visit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer || null,
      }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
