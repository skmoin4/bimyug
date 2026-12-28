"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { ArrowUp } from "lucide-react";

const CityScene = dynamic(() => import("@/components/three/CityScene"), { ssr: false });

/** The closing view: the BIMyug wordmark, lit where the pointer is, standing behind a 3D skyline. */
export function FooterCity() {
  const word = useRef<HTMLParagraphElement>(null);

  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    const el = word.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--wx", `${e.clientX - r.left}px`);
    el.style.setProperty("--wy", `${e.clientY - r.top}px`);
  }

  return (
    <div onPointerMove={onMove} className="relative h-[clamp(24rem,74vh,46rem)] overflow-hidden">
      <p ref={word} aria-hidden="true" className="wordmark absolute inset-x-0 top-[6%] text-center text-[25vw] lg:text-[21vw]">
        BIMyug
      </p>
      <CityScene />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#05060a] to-transparent" />
    </div>
  );
}

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group flex items-center gap-3 text-[var(--muted)] transition-colors hover:text-white"
    >
      Back to top
      <span className="grid h-10 w-10 place-items-center rounded-full border border-[var(--rule-strong)] transition-all group-hover:-translate-y-1 group-hover:border-[#ff7a3d] group-hover:bg-[#ff5a36] group-hover:text-white">
        <ArrowUp size={16} />
      </span>
    </button>
  );
}
