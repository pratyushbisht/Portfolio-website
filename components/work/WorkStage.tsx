"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDock } from "@/components/dock/DockContext";
import { projectStickies } from "@/lib/board-copy";
import { isCalm } from "@/lib/media";
import { coverFor, workCards } from "@/lib/projects";
import type { ProjectRing } from "./projectRing";

const N = workCards.length;
const at = (target: number) => ((target % N) + N) % N;

const Arrow = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const LEFT = "M20 12H4m6-6-6 6 6 6";
const RIGHT = "M4 12h16m-6-6 6 6-6 6";

/**
 * The project picker. Everything here is ordinary HTML that works by itself; the 3D
 * ring is an extra that loads afterwards, on this page only, and can fail quietly.
 */
export function WorkStage() {
  /** Never wraps, so the ring always turns the short way round. */
  const [target, setTarget] = useState(0);
  /** No 3D in this browser: the cover takes the ring's place. */
  const [flat, setFlat] = useState(false);
  const current = at(target);
  const card = workCards[current];

  const stageRef = useRef<HTMLElement>(null);
  const selectionRef = useRef<HTMLDivElement>(null);
  const ring = useRef<ProjectRing | null>(null);
  const latest = useRef(0);
  const { setPage } = useDock();

  const step = useCallback((delta: number) => setTarget((t) => t + delta), []);
  const goTo = (i: number) => {
    let d = at(i - current);
    if (d > N / 2) d -= N;
    if (d) step(d);
  };

  useEffect(() => {
    latest.current = target;
    ring.current?.turnTo(target, workCards[at(target)].ring.color);
  }, [target]);

  useEffect(() => {
    let cancelled = false;
    const drop = () => {
      ring.current?.dispose();
      ring.current = null;
    };
    (async () => {
      const { createProjectRing } = await import("./projectRing");
      // The objects' screens are drawn with the site font, so have it ready first.
      const fontFamily = getComputedStyle(document.body).fontFamily;
      await Promise.race([
        Promise.all([document.fonts.load(`600 30px ${fontFamily}`), document.fonts.load(`500 30px ${fontFamily}`)]),
        new Promise((done) => setTimeout(done, 1500)),
      ]).catch(() => {});
      if (cancelled || !stageRef.current || !selectionRef.current) return;
      ring.current = createProjectRing({
        stage: stageRef.current,
        selection: selectionRef.current,
        models: workCards.map((c) => c.ring.model),
        target: latest.current,
        color: workCards[at(latest.current)].ring.color,
        calm: isCalm(),
        compact: window.matchMedia("(max-width: 760px), (max-height: 500px)").matches,
        fontFamily,
        onStep: step,
        onLost: () => {
          drop();
          setFlat(true);
        },
      });
      setFlat(false);
    })().catch(() => {
      // No WebGL (or the file did not load): show the cover large instead.
      if (!cancelled) setFlat(true);
    });
    return () => {
      cancelled = true;
      drop();
    };
  }, [step]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const r = stageRef.current?.getBoundingClientRect();
      if (!r || r.bottom < window.innerHeight * 0.3) return; // the ring is scrolled away
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  // The puzzle icon means "my work": on this page that is the full list.
  useEffect(() => {
    setPage({
      jumps: {
        work: () =>
          document.getElementById("all-projects")?.scrollIntoView({ behavior: isCalm() ? "instant" : "smooth" }),
      },
    });
    return () => setPage(null);
  }, [setPage]);

  return (
    <section ref={stageRef} className={`ring-stage${flat ? " is-flat" : ""}`} aria-label="Projects">
      {/* One layer per project colour: they crossfade with opacity only. */}
      <div aria-hidden="true" className="ring-colors">
        {workCards.map((c, i) => (
          <div key={c.slug} className={i === current ? "is-on" : ""} style={{ background: c.ring.color }} />
        ))}
      </div>
      <div aria-hidden="true" className="ring-shades">
        {workCards.map((c, i) => (
          <div
            key={c.slug}
            className={i === current ? "is-on" : ""}
            style={{ "--bg": c.ring.color } as React.CSSProperties}
          />
        ))}
      </div>

      <div ref={selectionRef} className="ring-selection" aria-hidden="true">
        <b>{card.ring.label}</b>
        <i />
        <i />
        <i />
        <i />
      </div>

      <div className="ring-cover">
        <small>Cover</small>
        <div>
          {workCards.map((c, i) => {
            const cover = coverFor(c);
            return (
              <Image
                key={c.slug}
                src={cover.src}
                alt={i === current ? cover.alt : ""}
                aria-hidden={i !== current}
                width={580}
                height={305}
                quality={90}
                sizes={flat ? "(max-width: 1023px) 95vw, 50vw" : "(min-width: 1440px) 18vw, 260px"}
                priority={i === 0}
                draggable={false}
                className={i === current ? "is-on" : ""}
                style={{ objectPosition: cover.position }}
              />
            );
          })}
        </div>
        <p>{projectStickies[card.slug]}</p>
      </div>

      <div className="ring-info" aria-live="polite">
        <small>
          {current + 1} / {N} · {card.meta}
        </small>
        <h1>{card.title}</h1>
        <p>{card.caption}</p>
      </div>

      <div className="ring-bars" role="group" aria-label="Choose a project">
        {workCards.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            aria-label={c.title}
            aria-current={i === current ? "true" : undefined}
            onClick={() => goTo(i)}
          />
        ))}
      </div>
      <div className="ring-controls">
        <button type="button" aria-label="Previous project" onClick={() => step(-1)}>
          <Arrow d={LEFT} />
        </button>
        <button type="button" aria-label="Next project" onClick={() => step(1)}>
          <Arrow d={RIGHT} />
        </button>
        <Link href={`/work/${card.slug}`}>
          View project
          <span>
            <Arrow d={RIGHT} />
          </span>
        </Link>
      </div>
    </section>
  );
}
