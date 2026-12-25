"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { isCalm } from "@/lib/media";
import { contactEmail } from "@/lib/socialLinks";

const FIELDS = [
  ["Valid from", "Summer 2027"],
  ["Status", "Available"],
  ["Restrictions", "Needs coffee"],
  ["Endorsements", "Dogs, mostly"],
];
const BACK = [
  ["Timezone", "EST (UTC-5)"],
  ["Based in", "West Lafayette"],
];

const START_ANGLE = 13;
const MAX_ANGLE = 32;
const SPRING = 26;
const DAMPING = 1.5;

/** Design License on a lanyard: drag to swing it, click (or use the button) to flip it. */
export function LicenseBadge() {
  const [flipped, setFlipped] = useState(false);
  const swingRef = useRef<HTMLDivElement>(null);
  const sim = useRef({ angle: 0, speed: 0, grab: null as number | null, moved: 0, raf: 0, last: 0 });

  const apply = useCallback(() => {
    if (swingRef.current) swingRef.current.style.transform = `rotate(${sim.current.angle}deg)`;
  }, []);

  /** Runs only while the badge is moving; stops itself once settled. */
  const swing = useCallback(() => {
    const s = sim.current;
    if (s.raf || isCalm()) return;
    s.last = 0;
    const tick = (t: number) => {
      const dt = Math.min(0.033, s.last ? (t - s.last) / 1000 : 0.016);
      s.last = t;
      s.speed += (-SPRING * s.angle - DAMPING * s.speed) * dt;
      s.angle += s.speed * dt;
      const settled = Math.abs(s.angle) < 0.03 && Math.abs(s.speed) < 0.06;
      if (settled) s.angle = s.speed = 0;
      apply();
      s.raf = settled ? 0 : requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [apply]);

  const halt = useCallback(() => {
    cancelAnimationFrame(sim.current.raf);
    sim.current.raf = 0;
  }, []);

  useEffect(() => {
    if (!isCalm()) {
      sim.current.angle = START_ANGLE;
      apply();
      swing();
    }
    return halt;
  }, [apply, swing, halt]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button) return;
    halt();
    sim.current.grab = e.clientX;
    sim.current.moved = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = sim.current;
    if (s.grab === null) return;
    const d = e.clientX - s.grab;
    s.moved = Math.max(s.moved, Math.abs(d));
    if (isCalm()) return; // hangs still
    const next = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, -d / 9));
    s.speed = (next - s.angle) * 14;
    s.angle = next;
    apply();
  };
  const onUp = (e: React.PointerEvent) => {
    const s = sim.current;
    if (s.grab === null) return;
    s.grab = null;
    if (e.type === "pointerup" && s.moved < 5) setFlipped((f) => !f);
    swing();
  };

  return (
    <section className="badge" aria-label="Pratyush's design license">
      <div className="badge-rig">
        <div ref={swingRef} className="badge-swing">
          <div className="badge-strap" />
          <div
            className={`badge-card${flipped ? " is-flipped" : ""}`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <div className="badge-face" aria-hidden={flipped}>
              <div className="badge-head">
                <b>
                  Design
                  <br />
                  License
                </b>
                <span>Class UX</span>
              </div>
              <div className="badge-ribbon" />
              <div className="badge-body">
                <Image
                  src="/about/golden-gate.jpg"
                  alt="Pratyush"
                  width={300}
                  height={400}
                  sizes="272px"
                  priority
                  draggable={false}
                />
                <dl>
                  <div>
                    <dt>Name</dt>
                    <dd className="is-big">Pratyush Bisht</dd>
                  </div>
                  <div>
                    <dt>Licensed to</dt>
                    <dd>Design, research, prototype</dd>
                  </div>
                  <div>
                    <dt>Issued in</dt>
                    <dd>West Lafayette</dd>
                  </div>
                </dl>
              </div>
              <dl className="badge-fields">
                {FIELDS.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="badge-sign">
                <em aria-hidden="true">Pratyush</em>
                <p>
                  Not a real ID.
                  <br />
                  Real designer, though.
                </p>
              </div>
            </div>
            <div className="badge-face is-back" aria-hidden={!flipped}>
              <Image src="/mascot/wave-a.png" alt="" width={510} height={1040} sizes="90px" draggable={false} />
              <h2>If found, please return to a good design team</h2>
              <ul>
                {BACK.map(([k, v]) => (
                  <li key={k}>
                    <span>{k}</span>
                    <span>{v}</span>
                  </li>
                ))}
              </ul>
              <p>{contactEmail}</p>
            </div>
          </div>
          <div className="badge-clip" />
        </div>
      </div>
      <button type="button" className="badge-flip" aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
        Flip the card
      </button>
    </section>
  );
}
