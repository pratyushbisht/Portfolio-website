import Link from "next/link";
import { links } from "@/lib/site";
import type { Entry } from "@/lib/about";

/** Position on the board, as CSS variables. Ignored by the column layout. */
export const at = (x: number, y: number, w: number, r = 0, extra?: Record<string, string>) =>
  ({
    "--x": `${x}px`,
    "--y": `${y}px`,
    "--w": `${w}px`,
    "--r": `${r}deg`,
    ...extra,
  }) as React.CSSProperties;

export function Section({
  id,
  title,
  box: [x, y, w, h],
  color,
  tint,
}: {
  id: string;
  title: string;
  box: [number, number, number, number];
  color: string;
  tint: string;
}) {
  return (
    <div
      id={id}
      className="bd-section"
      style={at(x, y, w, 0, { "--h": `${h}px`, "--line": color, "--tint": tint })}
    >
      <h2>{title}</h2>
    </div>
  );
}

export function Sticky({
  x,
  y,
  w,
  r,
  color,
  icon,
  children,
}: {
  x: number;
  y: number;
  w: number;
  r: number;
  color: string;
  icon?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bd-item sticky-note" data-free="" style={at(x, y, w, r, { "--c": color })}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {icon && <img src={icon} alt="" draggable={false} />}
    </div>
  );
}

export function EntryCard({ entry, x, y, w, color }: { entry: Entry; x: number; y: number; w: number; color: string }) {
  return (
    <article className="bd-item bd-entry" data-free="" style={at(x, y, w, 0, { "--k": color })}>
      <small>{entry.dates}</small>
      <h3>{entry.title}</h3>
      <b>{entry.org}</b>
      <p>{entry.description}</p>
    </article>
  );
}

/** Connector arrows between sections. */
export function Wires({ paths }: { paths: string[] }) {
  return (
    <svg className="bd-wires" width="1" height="1" aria-hidden="true">
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** Last stop of both boards. */
export function Closing({ y, children }: { y: number; children: React.ReactNode }) {
  return (
    <section id="contact" className="bd-item bd-closing" style={at(-2010, y, 800)}>
      <h2>Currently open to UX &amp; Product Design opportunities</h2>
      <p>{children}</p>
      <div className="bd-buttons">
        <Link className="bd-btn is-primary" href={links.getInTouch}>
          Get in touch
        </Link>
        <Link className="bd-btn" href={links.allProjects}>
          View all projects
        </Link>
      </div>
      <p className="bd-foot">© {new Date().getFullYear()} Pratyush Bisht. Currently @Purdue</p>
    </section>
  );
}
