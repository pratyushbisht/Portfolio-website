"use client";

import { useEffect } from "react";
import { useDock } from "@/components/dock/DockContext";
import { isCalm } from "@/lib/media";

/** This page is the contact section, so the coffee icon just returns to its top. */
export function ContactDock() {
  const { setPage } = useDock();
  useEffect(() => {
    setPage({
      jumps: { contact: () => window.scrollTo({ top: 0, behavior: isCalm() ? "instant" : "smooth" }) },
    });
    return () => setPage(null);
  }, [setPage]);
  return null;
}
