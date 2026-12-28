"use client";

import { useEffect, useRef } from "react";

/** Pulls its child toward the pointer while hovered. */
export function Magnetic({ children, strength = 0.25 }: { children: React.ReactNode; strength?: number }) {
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

/**
 * The square "pickbox" of a CAD pointer. It trails the native crosshair, widens over
 * anything clickable and shows a word over elements that set data-cursor.
 */
export function Pickbox() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pos = { x: -100, y: -100, bx: -100, by: -100 };
    let raf = 0;
    let shown = false;

    const onMove = (e: PointerEvent) => {
      const el = box.current;
      if (!el) return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!shown) {
        shown = true;
        pos.bx = pos.x;
        pos.by = pos.y;
        el.style.opacity = "1";
      }
      const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button, summary");
      const label = target?.closest<HTMLElement>("[data-cursor]")?.dataset.cursor;
      el.classList.toggle("is-view", !!label);
      el.classList.toggle("is-link", !!target && !label);
      el.textContent = label ?? "";
    };
    const loop = () => {
      pos.bx += (pos.x - pos.bx) * 0.2;
      pos.by += (pos.y - pos.by) * 0.2;
      if (box.current) box.current.style.transform = `translate(${pos.bx}px, ${pos.by}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={box} className="pickbox" aria-hidden="true" />;
}
