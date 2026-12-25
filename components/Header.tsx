"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { links } from "@/lib/site";
import { MascotWordmark } from "./HeaderMascot";

/** Two floating pills, the same on every page. The current route's own link is marked. */
export function Header() {
  const pathname = usePathname();
  const current = (href: string) =>
    (href === "/" ? pathname === "/" : pathname.startsWith(href)) ? ("page" as const) : undefined;

  return (
    // Case studies have text scrolling right under the pills, so they get a backdrop.
    <header className={`site-header${/^\/work\/./.test(pathname) ? " has-backdrop" : ""}`} data-ui="">
      <nav aria-label="Primary" className="nav-pill">
        <MascotWordmark current={pathname === "/"} />
        <Link href="/work" aria-current={current("/work")} data-after-mascot="">
          Work
        </Link>
        <Link href="/about" aria-current={current("/about")}>
          About
        </Link>
      </nav>
      <div className="nav-pill">
        <a className="nav-resume" href={links.resume} target="_blank" rel="noopener noreferrer">
          Resume
        </a>
        <Link className="nav-cta" href={links.getInTouch} aria-current={current("/contact")}>
          Get in touch
        </Link>
      </div>
    </header>
  );
}
