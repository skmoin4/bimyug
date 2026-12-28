"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const steps = [
  { title: "Inquiry", who: "You", body: "Tell us your degree, your experience and the course you are looking at." },
  { title: "Counselling", who: "Counsellor", body: "A counsellor calls to walk you through the syllabus, batch timings and the fee." },
  { title: "Admission", who: "Office", body: "Confirm your seat and get your own student login." },
  { title: "Classes", who: "Trainer", body: "Join your batch, live or in the classroom. Recordings and notes sit in your account." },
  { title: "Tests & assignments", who: "You + trainer", body: "Timed tests after each module, assignments reviewed by the trainer, attendance on record." },
  { title: "Certificate", who: "Institute", body: "Finish the course and download a certificate anyone can verify by its number." },
];

/**
 * The route from inquiry to certificate, drawn as a structural grid: one numbered
 * grid line per step. It scrolls sideways on desktop and stacks on phones.
 */
export function Journey() {
  const zone = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = zone.current;
      const tr = track.current;
      if (!el || !tr) return;
      if (!desktop.matches) {
        tr.style.transform = "";
        return;
      }
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -rect.top / total));
      const distance = tr.scrollWidth - window.innerWidth + 80;
      tr.style.transform = `translate3d(${-p * Math.max(0, distance)}px, 0, 0)`;
      if (line.current) line.current.style.transform = `scaleX(${p})`;
      tr.querySelectorAll<HTMLElement>("[data-step]").forEach((card, i) => {
        card.dataset.on = p * (steps.length - 0.4) >= i - 0.35 ? "1" : "0";
      });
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

  return (
    <section ref={zone} id="journey" className="ink relative scroll-mt-10 lg:h-[330vh]">
      <div className="overflow-hidden py-24 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
        <div className="relative mx-auto w-full max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>How it works</b>
            </span>
            <span className="hidden sm:inline">Scroll to walk the route</span>
          </div>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <h2 data-split className="d2 max-w-3xl">
              Inquiry to certificate, <span className="accent">in six steps.</span>
            </h2>
            <Link href="/contact" className="btn-outline">
              Start with an inquiry <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="relative mt-12 lg:mt-16">
          {/* The dimension line the grid bubbles hang from (desktop) */}
          <span className="absolute left-0 right-0 top-[1.7rem] hidden h-px bg-[var(--rule)] lg:block" />
          <span ref={line} className="absolute left-0 right-0 top-[1.7rem] hidden h-px origin-left bg-[image:var(--grad)] lg:block" style={{ transform: "scaleX(0)" }} />

          <div ref={track} className="flex flex-col px-5 will-change-transform lg:flex-row lg:gap-10 lg:pl-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))]">
            {steps.map(({ title, who, body }, i) => (
              <article key={title} data-step data-on="0" className="group/step relative shrink-0 pb-10 lg:w-[21rem] lg:pb-0">
                <span className="absolute bottom-0 left-[1.7rem] top-[3.4rem] border-l border-dashed border-[var(--rule-strong)]" />
                <span className="display relative z-10 grid h-[3.4rem] w-[3.4rem] place-items-center rounded-full border border-[var(--rule-strong)] bg-[var(--bg)] text-2xl transition-colors duration-500 lg:group-data-[on=1]/step:border-[#ff6a3d] lg:group-data-[on=1]/step:bg-[#ff5a36] lg:group-data-[on=1]/step:text-white lg:group-data-[on=1]/step:shadow-[0_0_34px_rgba(255,106,61,.75)]">
                  {i + 1}
                </span>
                <div className="pl-[3.4rem] pt-5 transition-opacity duration-500 lg:min-h-[15rem] lg:pt-8 lg:group-data-[on=0]/step:opacity-40">
                  <p className="tag">By: {who}</p>
                  <h3 className="d3 mt-3">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
