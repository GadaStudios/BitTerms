"use client";

/** Fire-and-forget search analytics; never blocks the UI. */
export function recordSearch(term: string, slug: string) {
  if (typeof window === "undefined") return;

  const body = JSON.stringify({ term, slug });

  try {
    if (typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/search", blob)) return;
    }

    void fetch("/api/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      // Analytics are best-effort; a failure must never affect the user.
    });
  } catch {
    // Ignore.
  }
}
