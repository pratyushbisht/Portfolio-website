"use client";

import { usePathname, useRouter } from "next/navigation";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { STICKY, dockIcons, iconById, type DockIcon, type IconId } from "@/lib/board-icons";
import { isCalm, isColumn } from "@/lib/media";
import { useDock } from "./DockContext";
import "./dock.css";

const NOTE_COLORS = [STICKY.pink, STICKY.green, STICKY.yellow];
const TIP_MS = 2800;
/** Icons after which a divider is drawn. */
const DIVIDER_AFTER = new Set<IconId>(["pencil", "lego"]);

type Item = {
  key: number;
  path: string;
  space: "board" | "page";
} & (
  | { kind: "stamp"; icon: IconId; x: number; y: number; r: number }
  | { kind: "note"; icon: IconId; text: string; x: number; y: number; r: number; color: string }
  | { kind: "stroke"; d: string }
);
type NewItem = Item extends infer T ? (T extends Item ? Omit<T, "key" | "path" | "space"> : never) : never;

const tilt = (range: number) => Math.random() * range - range / 2;

/**
 * The icon dock. Lives in the layout so it stays mounted between pages; also owns
 * everything the icons do: stamps, fact stickies, drawing, and dragging stickies.
 * All of it is temporary and belongs to the page it was made on.
 */
export function Dock() {
  const pathname = usePathname();
  const router = useRouter();
  const { page } = useDock();
  const isWork = pathname === "/work";
  const shown = pathname === "/" || pathname === "/about" || pathname === "/contact" || isWork;

  const [tool, setTool] = useState<IconId>("mouse");
  const [items, setItems] = useState<Item[]>([]);
  const [tip, setTip] = useState({ text: "", on: false });
  const barRef = useRef<HTMLDivElement>(null);
  const ghostRef = useRef<HTMLImageElement>(null);
  const seen = useRef(new Set<IconId>());
  const nextKey = useRef(0);
  const tipTimer = useRef(0);
  const intro = useRef<Animation[]>([]);

  const toolIcon = iconById[tool];
  const stamping = shown && toolIcon.kind !== "tool";
  const drawing = shown && tool === "pencil";

  const say = useCallback((text: string) => {
    setTip({ text, on: true });
    window.clearTimeout(tipTimer.current);
    tipTimer.current = window.setTimeout(() => setTip((t) => ({ ...t, on: false })), TIP_MS);
  }, []);

  // New page: put the tools down and forget what was made on the last one.
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    setTool("mouse");
    setItems([]);
    setTip((t) => ({ ...t, on: false }));
    seen.current.clear();
    intro.current.forEach((a) => a.finish());
    intro.current = [];
  }, [pathname]);

  // Once per browser session (decided in <head>, see BOOT_SCRIPT): the icons float
  // around the headline, then drop into the dock.
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute("data-icon-intro")) return;
    root.removeAttribute("data-icon-intro");
    if (window.scrollY > 50) return;
    intro.current = [...(barRef.current?.querySelectorAll<HTMLElement>("[data-icon]") ?? [])].map((img, i) => {
      const [fx, fy] = iconById[img.dataset.icon as IconId].float;
      const r = img.parentElement!.getBoundingClientRect();
      const x = (fx / 100) * window.innerWidth - r.left - r.width / 2;
      const y = (fy / 100) * window.innerHeight - r.top - r.height / 2;
      const at = (dy: number, deg: number) => `translate(${x}px, ${y + dy}px) rotate(${deg}deg)`;
      return img.animate(
        [
          { transform: at(16, -12), opacity: 0 },
          { transform: at(0, 6), opacity: 1, offset: 0.14 },
          { transform: at(-16, -6), offset: 0.36 },
          { transform: at(0, 4), offset: 0.56, easing: "cubic-bezier(.6,0,.2,1)" },
          { transform: "none", opacity: 1 },
        ],
        { duration: 3200, delay: i * 55, fill: "backwards" },
      );
    });
  }, []);

  const place = useCallback(
    (item: NewItem, space: Item["space"]) =>
      setItems((all) => [...all, { ...item, key: nextKey.current++, path: pathname, space } as Item]),
    [pathname],
  );

  /** Board coordinates on the boards, page coordinates everywhere else. */
  const locate = useCallback(
    (clientX: number, clientY: number): [number, number, Item["space"]] => {
      if (page?.board && !isColumn()) return [...page.board.toLocal(clientX, clientY), "board"];
      return [clientX + window.scrollX, clientY + window.scrollY, "page"];
    },
    [page],
  );

  // Placing, drawing and dragging. Capture phase, so an active tool wins over links,
  // the board and the project ring underneath. Desktop only.
  useEffect(() => {
    if (!shown) return;
    const ownUi = (e: Event) => (e.target as Element).closest?.("[data-ui]");
    let end: (() => void) | null = null;

    const track = (move: (e: PointerEvent) => void, done?: () => void) => {
      const stop = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", stop);
        window.removeEventListener("pointercancel", stop);
        done?.();
        end = null;
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", stop);
      window.addEventListener("pointercancel", stop);
      end = stop;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button || !e.isPrimary || isColumn() || ownUi(e)) return;
      const icon = iconById[tool];
      if (icon.kind !== "tool") {
        const [x, y, space] = locate(e.clientX, e.clientY);
        if (icon.kind === "fun" && !seen.current.has(icon.id)) {
          const color = NOTE_COLORS[seen.current.size % NOTE_COLORS.length];
          seen.current.add(icon.id);
          place({ kind: "note", icon: icon.id, text: icon.fact, x: x - 80, y: y - 66, r: tilt(8), color }, space);
        } else {
          place({ kind: "stamp", icon: icon.id, x, y, r: tilt(30) }, space);
        }
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (tool === "pencil") {
        const [x, y, space] = locate(e.clientX, e.clientY);
        const key = nextKey.current++;
        let d = `M${x} ${y}l.1 0`;
        setItems((all) => [...all, { kind: "stroke", d, key, path: pathname, space }]);
        track((m) => {
          const [mx, my] = locate(m.clientX, m.clientY);
          d += `L${mx.toFixed(1)} ${my.toFixed(1)}`;
          setItems((all) => all.map((i) => (i.key === key ? ({ ...i, d } as Item) : i)));
        });
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const el = (e.target as Element).closest<HTMLElement>("[data-free]");
      if (!el) return;
      const scale = el.closest("[data-board]") ? (page?.board?.scale() ?? 1) : 1;
      const from = (v: string) => parseFloat(el.style.getPropertyValue(v)) || 0;
      const [dx, dy] = [from("--dx"), from("--dy")];
      el.classList.add("is-dragging");
      track(
        (m) => {
          el.style.setProperty("--dx", `${dx + (m.clientX - e.clientX) / scale}px`);
          el.style.setProperty("--dy", `${dy + (m.clientY - e.clientY) / scale}px`);
        },
        () => el.classList.remove("is-dragging"),
      );
    };
    // While a tool is held, a mouse click on a link stamps or draws instead of opening it.
    const onClick = (e: MouseEvent) => {
      if (tool === "mouse" || !e.detail || isColumn() || ownUi(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTool("mouse");

    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    return () => {
      end?.();
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [shown, tool, page, pathname, locate, place]);

  // Cursor for the active tool, and the icon that follows the pointer.
  useEffect(() => {
    if (stamping) document.body.dataset.tool = "stamp";
    else if (drawing) document.body.dataset.tool = "pen";
    if (!stamping) return () => void delete document.body.dataset.tool;
    const follow = (e: PointerEvent) => {
      if (ghostRef.current) ghostRef.current.style.transform = `translate(${e.clientX - 23}px, ${e.clientY - 23}px)`;
    };
    window.addEventListener("pointermove", follow);
    return () => {
      window.removeEventListener("pointermove", follow);
      delete document.body.dataset.tool;
    };
  }, [stamping, drawing]);

  const onPick = (icon: DockIcon, e: React.MouseEvent) => {
    // Phones and keyboards have no pointer to place things with.
    const direct = isColumn() || e.detail === 0;

    if (icon.kind === "tool") {
      setTool(icon.id);
      const where = page?.board ? "board" : "page";
      say(icon.id === "mouse" ? (page?.board ? "Drag anything on the board" : "Back to normal") : `Draw anywhere on the ${where}`);
      return;
    }
    if (icon.kind === "jump") {
      const jump = page?.jumps[icon.to];
      if (!jump) return router.push(icon.fallback);
      jump();
      if (direct) return;
    } else if (direct) {
      const w = document.documentElement.clientWidth;
      const [x, y, space] = locate(
        60 + Math.random() * (w - 120),
        window.innerHeight * (0.3 + Math.random() * 0.3),
      );
      place({ kind: "stamp", icon: icon.id, x, y, r: tilt(30) }, space);
      return say(icon.fact);
    }
    if (tool === icon.id && icon.kind === "fun") return setTool("mouse"); // press again to put it down
    setTool(icon.id);
    if (ghostRef.current) ghostRef.current.style.transform = `translate(${e.clientX - 23}px, ${e.clientY - 23}px)`;
    say(page?.board ? "Now click the board to stamp it" : "Now click the page to stamp it. Press Esc to stop.");
  };

  const labelFor = (icon: DockIcon) =>
    icon.id === "puzzle" && pathname === "/about" ? "Puzzle: my experience" : icon.label;

  const draw = (space: Item["space"]) => {
    const mine = items.filter((i) => i.path === pathname && i.space === space);
    const strokes = mine.filter((i) => i.kind === "stroke");
    return (
      <>
        {mine.map((i) =>
          i.kind === "stamp" ? (
            <Stamp key={i.key} icon={i.icon} x={i.x} y={i.y} r={i.r} pop={!isCalm()} />
          ) : i.kind === "note" ? (
            <div
              key={i.key}
              data-free=""
              className="sticky-note dock-note is-new"
              style={{ left: i.x, top: i.y, rotate: `${i.r}deg`, background: i.color }}
            >
              {i.text}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={iconById[i.icon].src} alt="" draggable={false} data-img={i.icon} />
            </div>
          ) : null,
        )}
        {strokes.length > 0 && (
          <svg className="dock-ink" width="1" height="1" aria-hidden="true">
            {strokes.map((s) => (
              <path key={s.key} d={s.kind === "stroke" ? s.d : ""} />
            ))}
          </svg>
        )}
      </>
    );
  };

  return (
    <>
      {page?.board && createPortal(draw("board"), page.board.layer)}
      <div className="dock-page-layer">{draw("page")}</div>

      <div className={`dock-tip${tip.on && shown ? " is-on" : ""}${isWork ? " is-work" : ""}`} role="status">
        {tip.text}
      </div>
      <div
        ref={barRef}
        className={`dock${isWork ? " is-work" : ""}`}
        role="toolbar"
        aria-label="Icon dock"
        data-ui=""
        hidden={!shown}
      >
        {dockIcons.map((icon) => (
          <Fragment key={icon.id}>
            <button
              type="button"
              aria-label={labelFor(icon)}
              aria-pressed={tool === icon.id}
              className={icon.kind === "tool" ? "dock-tool" : undefined}
              onClick={(e) => onPick(icon, e)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon.src} alt="" draggable={false} data-icon={icon.id} data-img={icon.id} />
            </button>
            {DIVIDER_AFTER.has(icon.id) && <hr className={icon.kind === "tool" ? "dock-tool" : undefined} />}
          </Fragment>
        ))}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ghostRef} className="dock-ghost" src={toolIcon.src} alt="" data-img={tool} hidden={!stamping} />
    </>
  );
}

/** One stamped icon. Also used for the few that decorate the boards from the start. */
export function Stamp({ icon, x, y, r, pop }: { icon: IconId; x: number; y: number; r: number; pop?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={`dock-stamp${pop ? " is-new" : ""}`}
      src={iconById[icon].src}
      alt=""
      data-img={icon}
      style={{ left: x, top: y, rotate: `${r}deg` }}
    />
  );
}
