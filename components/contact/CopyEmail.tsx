"use client";

import { useEffect, useRef, useState } from "react";
import { contactEmail } from "@/lib/socialLinks";

export function CopyEmail() {
  const [label, setLabel] = useState("Copy");
  const linkRef = useRef<HTMLAnchorElement>(null);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setLabel("Copied");
    } catch {
      // No clipboard access (for example over plain http): select the address instead.
      if (linkRef.current) window.getSelection()?.selectAllChildren(linkRef.current);
      setLabel("Selected");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLabel("Copy"), 1600);
  };

  return (
    <div className="contact-mail">
      <a ref={linkRef} href={`mailto:${contactEmail}`}>
        {contactEmail}
      </a>
      <button type="button" onClick={copy} aria-label={label === "Copy" ? "Copy email address" : label}>
        {label}
      </button>
      <span className="sr-only" role="status">
        {label === "Copy" ? "" : label}
      </span>
    </div>
  );
}
