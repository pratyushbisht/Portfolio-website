"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDock, type DockPage } from "@/components/dock/DockContext";
import type { JumpTarget } from "@/lib/board-icons";
import { COLUMN_QUERY, isCalm, isColumn } from "@/lib/media";
import "./board.css";

type Point = readonly [number, number];

/** Scroll distance per camera stop, in viewport heights. */
const STEP = 1.02;
const OVERVIEW_MS = 800;

/**
 * A large board seen through a sticky viewport. On desktop, normal page scroll moves a
 * camera from stop to stop (the wheel is never intercepted). In the column layout the
 * same markup is an ordinary scrolling page and none of the camera code runs.
 */
export function Board({
  stops,
  overview,
  anchors,
  jumps,
  children,
}: {
  /** Camera centres, in board coordinates, in reading order. */
  stops: Point[];
  /** Camera centre for "See whole board". */
  overview: Point;
  /** Element id on the board -> the stop that shows it. In-page links (#id) use this. */
  anchors: Record<string, number>;
  /** Dock icon targets this page has -> element id. */
  jumps: Partial<Record<JumpTarget, string>>;
  children: React.ReactNode;
}) {
  const { setPage } = useDock();
  const railRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const camera = useRef({ x: 0, y: 0, s: 1 });
  const over = useRef(false);
  const overAt = useRef(0);
  const [isOver, setIsOver] = useState(false);
  // Props are static per page; a ref keeps the callbacks below stable.
  const config = useRef({ stops, overview, anchors, jumps });

  const draw = useCallback(() => {
    const world = worldRef.current;
    if (!world) return;
    if (isColumn()) {
      world.style.transform = "";
      return;
    }
    const { stops, overview } = config.current;
    const w = document.documentElement.clientWidth;
    const h = window.innerHeight;
    const t = Math.max(0, Math.min(stops.length - 1, window.scrollY / (h * STEP)));
    const i = Math.floor(t);
    // Rest at each stop, travel in between.
    let k = Math.max(0, Math.min(1, (t - i - 0.22) / 0.56));
    k = isCalm() ? Math.round(k) : k * k * (3 - 2 * k);
    const a = stops[i];
    const b = stops[Math.min(i + 1, stops.length - 1)];
    let x = a[0] + (b[0] - a[0]) * k;
    let y = a[1] + (b[1] - a[1]) * k;
    let s = Math.min(w / 1400, (h - 150) / 600) * (1 - 0.22 * Math.sin(Math.PI * k));
    if (over.current) {
      [x, y] = overview;
      s = Math.min(w / 4700, (h - 150) / 1900);
    }
    camera.current = { x, y, s };
    world.style.transform = `translate(${w / 2 - x * s}px, ${(h - 14) / 2 - y * s}px) scale(${s})`;
  }, []);

  const setOver = useCallback(
    (next: boolean) => {
      if (next === over.current) return;
      over.current = next;
      overAt.current = window.scrollY;
      setIsOver(next);
      const world = worldRef.current;
      if (world && !isCalm()) {
        world.style.transition = `transform ${OVERVIEW_MS}ms cubic-bezier(.16,1,.3,1)`;
        window.setTimeout(() => (world.style.transition = ""), OVERVIEW_MS + 20);
      }
      draw();
    },
    [draw],
  );

  const goToStop = useCallback(
    (n: number, behavior: ScrollBehavior = isCalm() ? "instant" : "smooth") => {
      setOver(false);
      window.scrollTo({ top: n * window.innerHeight * STEP, behavior });
    },
    [setOver],
  );

  /** Show the section with this id. Returns false when the board has no such section. */
  const goTo = useCallback(
    (id: string, instant = false) => {
      const n = config.current.anchors[id];
      if (n === undefined) return false;
      const behavior: ScrollBehavior = instant || isCalm() ? "instant" : "smooth";
      if (!isColumn()) goToStop(n, behavior);
      else if (n === 0) window.scrollTo({ top: 0, behavior });
      else document.getElementById(id)?.scrollIntoView({ block: "start", behavior });
      return true;
    },
    [goToStop],
  );

  // Before the browser paints, so arriving from another page never shows an unplaced board.
  useLayoutEffect(draw, [draw]);

  useEffect(() => {
    const onScroll = () => {
      if (over.current && Math.abs(window.scrollY - overAt.current) > 60) setOver(false);
      draw();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOver(false);
    const toHash = () => goTo(decodeURIComponent(window.location.hash.slice(1)), true);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", draw);
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", toHash);
    const mql = window.matchMedia(COLUMN_QUERY);
    mql.addEventListener("change", draw);
    draw();
    // Links such as /#work: place the camera after the browser and router have scrolled.
    const timer = window.location.hash ? window.setTimeout(toHash, 60) : 0;
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", draw);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", toHash);
      mql.removeEventListener("change", draw);
    };
  }, [draw, goTo, setOver]);

  // Tell the dock what is on this page.
  useEffect(() => {
    const page: DockPage = {
      jumps: Object.fromEntries(
        Object.entries(config.current.jumps).map(([target, id]) => [target, () => void goTo(id)]),
      ),
      board: {
        layer: layerRef.current!,
        scale: () => camera.current.s,
        toLocal: (cx, cy) => {
          const { x, y, s } = camera.current;
          const w = document.documentElement.clientWidth;
          return [(cx - w / 2) / s + x, (cy - (window.innerHeight - 14) / 2) / s + y];
        },
      },
    };
    setPage(page);
    return () => setPage(null);
  }, [goTo, setPage]);

  const onClick = (e: React.MouseEvent) => {
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    if (href?.startsWith("#") && goTo(href.slice(1))) e.preventDefault();
  };

  // Tabbing to something off screen moves the camera to the nearest stop.
  const onFocus = (e: React.FocusEvent) => {
    if (isColumn() || !e.target.matches(":focus-visible")) return;
    const item = (e.target as Element).closest<HTMLElement>(".bd-item");
    if (!item) return;
    const x = item.offsetLeft + item.offsetWidth / 2;
    const y = item.offsetTop + item.offsetHeight / 2;
    const distances = config.current.stops.map((p) => Math.hypot(p[0] - x, p[1] - y));
    goToStop(distances.indexOf(Math.min(...distances)));
  };

  // The browser may scroll the viewport itself to reveal a focused or linked element.
  // The camera is the only thing that should move, so undo that.
  const onViewScroll = () => {
    const view = viewRef.current;
    if (view && !isColumn()) view.scrollTop = view.scrollLeft = 0;
  };

  return (
    <div
      ref={railRef}
      className="bd-rail"
      style={{ "--stops": stops.length, "--cx": stops[0][0], "--cy": stops[0][1] } as React.CSSProperties}
    >
      <main ref={viewRef} className="bd-view" onScroll={onViewScroll} onClick={onClick} onFocus={onFocus}>
        <div ref={worldRef} className="bd-world" data-board="">
          <div className="bd-dots" aria-hidden="true" />
          {children}
          <div ref={layerRef} className="bd-layer" />
        </div>
      </main>
      <button type="button" className="bd-overview" data-ui="" onClick={() => setOver(!over.current)}>
        {isOver ? "Back to board" : "See whole board"}
      </button>
    </div>
  );
}
