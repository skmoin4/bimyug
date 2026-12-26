"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { chapters, stage } from "@/lib/stage";
import { site } from "@/lib/site";
import { Magnetic } from "./Interactive";

const StoryScene = dynamic(() => import("@/components/three/StoryScene"), { ssr: false });

type Chapter = {
  index: string;
  eyebrow: string;
  title: React.ReactNode;
  body: string;
  chips: { label: string; color?: string }[];
  href: string;
  cta: string;
};

export function StoryZone({ links }: { links: { architecture: string; structure: string; mep: string; coordination: string } }) {
  const zone = useRef<HTMLElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);

  const story: Chapter[] = [
    {
      index: "01",
      eyebrow: "Architecture",
      title: (
        <>
          Model the building, <span className="ember-text">don&apos;t just draw it.</span>
        </>
      ),
      body: "Start from levels and grids, then raise walls, floors, facades and stairs in Revit. Every plan, section and schedule comes out of one model.",
      chips: [{ label: "Revit Architecture" }, { label: "Families" }, { label: "Sheets & Schedules" }],
      href: links.architecture,
      cta: "BIM for Architecture",
    },
    {
      index: "02",
      eyebrow: "Structure",
      title: (
        <>
          See the skeleton <span className="ember-text">that holds it up.</span>
        </>
      ),
      body: "Strip the facade away and work on what carries the load: foundations, columns, beams, slabs and reinforcement, detailed to drawing standard.",
      chips: [{ label: "Revit Structure" }, { label: "Rebar Detailing" }, { label: "BBS" }],
      href: links.structure,
      cta: "BIM for Structure",
    },
    {
      index: "03",
      eyebrow: "MEP Services",
      title: (
        <>
          Route every duct, <span className="ember-text">pipe and cable.</span>
        </>
      ),
      body: "Open the floors up and design the services inside them. Calculate loads, size the systems and model each run exactly where it will be installed.",
      chips: [
        { label: "HVAC", color: "#38d6ff" },
        { label: "Plumbing", color: "#4ade80" },
        { label: "Electrical", color: "#ffc247" },
        { label: "Fire Fighting", color: "#ff4a3d" },
      ],
      href: links.mep,
      cta: "MEP Design Courses",
    },
    {
      index: "04",
      eyebrow: "Coordination",
      title: (
        <>
          Catch the clash <span className="ember-text">before the site does.</span>
        </>
      ),
      body: "Bring every discipline into one federated model, run clash detection, and resolve conflicts on screen instead of on site.",
      chips: [{ label: "Navisworks" }, { label: "Clash Reports" }, { label: "BIM 360 / ACC" }],
      href: links.coordination,
      cta: "BIM MEP Coordination",
    },
  ];

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = zone.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      stage.t = p * 5;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setActive(Math.min(4, Math.floor(stage.t + 0.25)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const jump = (i: number) => {
    const el = zone.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (total * (i + 0.12)) / 5, behavior: "smooth" });
  };

  const panel = (i: number) =>
    `col-start-1 row-start-1 self-end transition-all duration-700 ease-out lg:self-center ${
      active === i ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 " + (active > i ? "-translate-y-8" : "translate-y-8")
    }`;

  return (
    <section ref={zone} className="relative h-[620vh]" aria-label="Explore the BIM model">
      <div className="sticky top-0 h-svh overflow-hidden">
        <StoryScene />

        {/* Readability scrims: left on desktop, bottom on phones */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[#07060a] via-[#07060a]/70 to-transparent lg:block lg:w-[58%]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[68%] bg-gradient-to-t from-[#07060a] via-[#07060a]/95 via-55% to-transparent lg:hidden" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#07060a] to-transparent" />

        <div className="relative mx-auto flex h-full max-w-7xl items-end px-5 pb-24 lg:items-center lg:pb-0">
          <div className="grid w-full lg:max-w-[52%]">
            {/* Hero */}
            <div className={panel(0)}>
              <p className="hero-rise glass mono hidden w-fit rounded-full px-4 py-1.5 sm:block text-[11px] tracking-[0.14em] text-white/70" style={{ animationDelay: "1.55s" }}>
                {site.legacy.toUpperCase()}
              </p>
              <h1 className="mt-5 text-[clamp(2.4rem,5.1vw,4.7rem)] lg:whitespace-nowrap font-extrabold leading-[0.98] tracking-[-0.04em]">
                <span className="block overflow-hidden pb-1">
                  <span className="hero-line block" style={{ animationDelay: "1.6s" }}>
                    Where engineers
                  </span>
                </span>
                <span className="block overflow-hidden pb-1">
                  <span className="hero-line block" style={{ animationDelay: "1.72s" }}>
                    become <span className="ember-text">BIM</span>
                  </span>
                </span>
                <span className="block overflow-hidden pb-3">
                  <span className="hero-line ember-text block" style={{ animationDelay: "1.84s" }}>
                    professionals.
                  </span>
                </span>
              </h1>
              <p className="hero-rise mt-5 max-w-md text-base leading-relaxed text-white/65 lg:text-lg" style={{ animationDelay: "2.05s" }}>
                {site.tagline}. Project-based BIM and MEP design training for architects and civil, mechanical and
                electrical engineers.
              </p>
              <div className="hero-rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "2.2s" }}>
                <Magnetic>
                  <Link href="/courses" className="btn-ember">
                    Explore Courses <ArrowRight size={18} />
                  </Link>
                </Magnetic>
                <Magnetic>
                  <Link href="/contact" className="btn-line">
                    Request a Call Back
                  </Link>
                </Magnetic>
              </div>
            </div>

            {/* Chapters */}
            {story.map((c, i) => (
              <div key={c.index} className={panel(i + 1)}>
                <p className="eyebrow">
                  {c.index} / {c.eyebrow}
                </p>
                <h2 className="mt-5 text-[clamp(2rem,4.4vw,3.7rem)] font-bold leading-[1.04] tracking-[-0.035em]">{c.title}</h2>
                <p className="mt-5 max-w-md text-base leading-relaxed text-white/65">{c.body}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {c.chips.map((chip) => (
                    <span key={chip.label} className="glass mono flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] text-white/80">
                      {chip.color && <i className="h-2 w-2 rounded-full" style={{ background: chip.color, boxShadow: `0 0 10px ${chip.color}` }} />}
                      {chip.label}
                    </span>
                  ))}
                </div>
                <Link
                  href={c.href}
                  tabIndex={active === i + 1 ? 0 : -1}
                  className="group mt-7 inline-flex items-center gap-2 border-b border-white/25 pb-1 text-sm font-semibold hover:border-[var(--ember-2)]"
                >
                  {c.cta}
                  <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Chapter rail */}
        <nav className="absolute right-5 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex" aria-label="Model views">
          {chapters.map((c, i) => (
            <button key={c.key} type="button" onClick={() => jump(i)} className="group flex items-center gap-3" aria-current={active === i}>
              <span className={`mono text-[10px] uppercase tracking-[0.2em] transition-all ${active === i ? "text-white" : "text-white/0 group-hover:text-white/60"}`}>
                {c.label}
              </span>
              <span className={`h-px transition-all duration-500 ${active === i ? "w-10 bg-[var(--ember-2)]" : "w-4 bg-white/30 group-hover:w-6"}`} />
            </button>
          ))}
        </nav>

        {/* HUD */}
        <div className="absolute inset-x-5 bottom-6 flex items-center gap-4 lg:inset-x-8">
          <span className="mono text-[10px] tracking-[0.2em] text-white/50">
            VIEW 0{active + 1} / 05 <span className="hidden sm:inline">· {chapters[active].label.toUpperCase()}</span>
          </span>
          <span className="relative h-px flex-1 bg-white/15">
            <span ref={bar} className="ember-bg absolute inset-0 origin-left" style={{ transform: "scaleX(0)" }} />
          </span>
          <span className={`mono flex items-center gap-2 text-[10px] tracking-[0.2em] text-white/50 transition-opacity ${active === 0 ? "opacity-100" : "opacity-0"}`}>
            SCROLL <ArrowDown size={12} className="animate-bounce" />
          </span>
        </div>
      </div>
    </section>
  );
}
