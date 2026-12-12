"use client";

import { useEffect } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

/** Counts one view per project per browser session, for the back office dashboard. */
export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `eicad-viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked: still count it, the server de-duplicates too */
    }
    fetch(`${API_URL}/api/track/project/${encodeURIComponent(slug)}`, { method: "POST", keepalive: true }).catch(() => {});
  }, [slug]);

  return null;
}
