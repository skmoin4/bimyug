"use client";

import { useEffect, useRef } from "react";

/** Pulls its child toward the pointer while hovered. */
export function Magnetic({ children, strength = 0.3 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  function onMove(e: React.PointerEvent<HTMLSpanElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * strength;
    const y = (e.clientY - (r.top + r.height / 2)) * strength;
    el.style.transform = `translate(${x}px, ${y}px)`;
  }

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => ref.current && (ref.current.style.transform = "")}
      className="inline-block transition-transform duration-300 ease-out will-change-transform"
    >
      {children}
    </span>
  );
}

/** Tracks the pointer for the CSS spotlight (--mx / --my) and tilts the card in 3D. */
export function Spotlight({
  children,
  className = "",
  style,
  tilt = 6,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  tilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
    if (e.pointerType === "mouse" && tilt) {
      el.style.transform = `perspective(1100px) rotateY(${(x - 0.5) * tilt}deg) rotateX(${(0.5 - y) * tilt}deg)`;
    }
  }

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => ref.current && (ref.current.style.transform = "")}
      style={style}
      className={`transition-transform duration-300 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/** Dot + ring cursor for mouse users. Grows over links; shows a label over [data-cursor] elements. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pos = { x: -100, y: -100, rx: -100, ry: -100 };
    let raf = 0;
    let shown = false;

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!shown && dot.current && ring.current) {
        shown = true;
        pos.rx = pos.x;
        pos.ry = pos.y;
        dot.current.style.opacity = "1";
        ring.current.style.opacity = "1";
      }
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button, summary, input, select, textarea");
      const el = ring.current;
      if (!el) return;
      const label = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      el.classList.toggle("is-view", !!label);
      el.classList.toggle("is-link", !!target && !label);
      el.textContent = label ?? "";
    };
    const loop = () => {
      pos.rx += (pos.x - pos.rx) * 0.18;
      pos.ry += (pos.y - pos.ry) * 0.18;
      if (dot.current) dot.current.style.transform = `translate(${pos.x}px, ${pos.y}px)`;
      if (ring.current) ring.current.style.transform = `translate(${pos.rx}px, ${pos.ry}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
