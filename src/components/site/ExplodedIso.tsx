"use client";

import { useEffect, useRef, useState } from "react";

const C = 0.866;
const S = 0.5;
const pt = (x: number, y: number, z: number): [number, number] => [140 + (x - y) * C, 205 + (x + y) * S - z];
const P = (x: number, y: number, z: number) => pt(x, y, z).map((n) => n.toFixed(1)).join(",");

function Box({ x, y, z, w, d, h, stroke }: { x: number; y: number; z: number; w: number; d: number; h: number; stroke?: string }) {
  const top = `M${P(x, y, z + h)} L${P(x + w, y, z + h)} L${P(x + w, y + d, z + h)} L${P(x, y + d, z + h)} Z`;
  const left = `M${P(x, y + d, z + h)} L${P(x, y + d, z)} L${P(x + w, y + d, z)} L${P(x + w, y + d, z + h)} Z`;
  const right = `M${P(x + w, y + d, z + h)} L${P(x + w, y + d, z)} L${P(x + w, y, z)} L${P(x + w, y, z + h)} Z`;
  return (
    <g stroke={stroke}>
      <path d={left} fill="var(--fig-side)" />
      <path d={right} fill="var(--fig-right)" />
      <path d={top} fill="var(--fig-top)" />
    </g>
  );
}

const STOREY = 17;
const SLAB = 4;
const MAX_GAP = 24;

const services = [
  { name: "Plumbing", color: "var(--plumb)" },
  { name: "HVAC duct", color: "var(--hvac)" },
  { name: "Cable tray", color: "var(--elec)" },
];

/**
 * A four-storey frame that pulls apart to show the services between its floors.
 * The gap follows the pointer across the figure; without a pointer it follows scroll.
 */
export function ExplodedIso({ className = "" }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [gap, setGap] = useState(7);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const s = { cur: 7, target: 7, hover: false, raf: 0 };
    const step = () => {
      s.raf = 0;
      s.cur += (s.target - s.cur) * 0.14;
      if (Math.abs(s.target - s.cur) < 0.05) s.cur = s.target;
      else s.raf = requestAnimationFrame(step);
      setGap(s.cur);
    };
    const go = (target: number) => {
      s.target = Math.min(MAX_GAP, Math.max(0, target));
      if (!s.raf) s.raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      s.hover = true;
      go(((e.clientX - r.left) / r.width) * MAX_GAP * 1.15);
    };
    const onLeave = () => {
      s.hover = false;
      onScroll();
    };
    const onScroll = () => {
      if (s.hover) return;
      const r = el.getBoundingClientRect();
      // Closed as it enters from below, fully open as it passes the middle of the screen.
      const p = 1 - (r.top + r.height * 0.5) / window.innerHeight;
      go(p * 2.2 * MAX_GAP);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(s.raf);
    };
  }, []);

  const level = (i: number) => i * (STOREY + SLAB + gap);
  const open = Math.min(1, gap / 9);
  const cols: [number, number][] = [
    [-31, -31],
    [25, -31],
    [-31, 25],
  ];

  return (
    <div ref={wrap} className={className}>
      <svg
        viewBox="52 28 262 226"
        className="glyph h-full w-full"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeLinecap="round"
        strokeLinejoin="round"
        role="img"
        aria-label="A building frame pulled apart floor by floor, showing plumbing, an HVAC duct and a cable tray between the slabs"
      >
        {[0, 1, 2, 3].map((i) => {
          const z = level(i);
          const top = z + SLAB;
          return (
            <g key={i}>
              {/* Columns hang from the slab, so opening the model leaves them in mid-air */}
              {i > 0 && cols.map(([x, y]) => <Box key={`${x}${y}`} x={x} y={y} z={z - STOREY} w={6} d={6} h={STOREY} />)}
              {i > 0 && <Box x={25} y={25} z={z - STOREY} w={6} d={6} h={STOREY} />}
              <Box x={-35} y={-35} z={z} w={70} d={70} h={SLAB} />

              {i === 0 && (
                <g stroke="var(--plumb)" strokeWidth={3.2}>
                  <path d={`M${P(-18, 10, top + 5)} L${P(14, 10, top + 5)} L${P(14, 10, top + 5 + (STOREY - 5) + gap)}`} />
                  <path d={`M${P(-18, 10, top + 5)} L${P(14, 10, top + 5)} L${P(14, 10, top + 5 + (STOREY - 5) + gap)}`} stroke="var(--fig-top)" strokeWidth={1.4} />
                </g>
              )}
              {i === 1 && (
                <>
                  <Box x={-28} y={-6} z={top + 4} w={56} d={11} h={7} stroke="var(--hvac)" />
                  <Box x={4} y={5} z={top + 4} w={10} d={22} h={7} stroke="var(--hvac)" />
                </>
              )}
              {i === 2 && (
                <g stroke="var(--elec)">
                  <Box x={-30} y={12} z={top + 8} w={60} d={8} h={2} stroke="var(--elec)" />
                  {[-22, -10, 2, 14].map((x) => (
                    <path key={x} d={`M${P(x, 12, top + 10)} L${P(x, 20, top + 10)}`} />
                  ))}
                </g>
              )}
            </g>
          );
        })}

        {/* Leaders: appear as the floors separate */}
        <g style={{ opacity: open }} className="mono" fontSize="7.2" letterSpacing="0.9">
          {services.map((sv, i) => {
            const z = level(i) + SLAB + 8;
            const [x, y] = pt(35, i === 0 ? 10 : 0, z);
            return (
              <g key={sv.name}>
                <path d={`M${x.toFixed(1)} ${y.toFixed(1)} L232 ${y.toFixed(1)}`} strokeDasharray="2 2.5" strokeWidth={0.7} />
                <circle cx={x} cy={y} r="1.8" fill={sv.color} stroke="none" />
                <rect x="236" y={y - 3.6} width="7" height="7" fill={sv.color} stroke="none" />
                <text x="248" y={y + 2.6} fill="currentColor" stroke="none">
                  {sv.name.toUpperCase()}
                </text>
              </g>
            );
          })}
          {(() => {
            const [x, y] = pt(35, 0, level(3) + SLAB);
            return (
              <g>
                <path d={`M${x.toFixed(1)} ${y.toFixed(1)} L232 ${y.toFixed(1)}`} strokeDasharray="2 2.5" strokeWidth={0.7} />
                <text x="236" y={y + 2.6} fill="currentColor" stroke="none">
                  ROOF SLAB
                </text>
              </g>
            );
          })()}
        </g>

        {/* Dimension string for the gap */}
        <g stroke="var(--accent)" strokeWidth={0.8}>
          <path d={`M72 ${pt(-35, 35, level(0) + SLAB)[1].toFixed(1)} V${pt(-35, 35, level(3) + SLAB)[1].toFixed(1)}`} />
          {[0, 1, 2, 3].map((i) => {
            const y = pt(-35, 35, level(i) + SLAB)[1].toFixed(1);
            return <path key={i} d={`M68 ${y} H76`} />;
          })}
        </g>
      </svg>
    </div>
  );
}
