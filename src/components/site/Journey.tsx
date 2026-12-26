"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ClipboardList,
  GraduationCap,
  MessageSquareText,
  PhoneCall,
  UserCheck,
} from "lucide-react";

const steps = [
  { icon: MessageSquareText, title: "Inquiry", body: "Tell us about your background and the course you are interested in." },
  { icon: PhoneCall, title: "Counselling", body: "A counsellor calls you to explain the syllabus, batch timings and fees." },
  { icon: UserCheck, title: "Admission", body: "Confirm your seat and receive your own student login." },
  { icon: CalendarClock, title: "Batch & classes", body: "Join your batch, attend live or classroom sessions and open your study material." },
  { icon: ClipboardList, title: "Tests & assignments", body: "Take tests online, submit assignments and track attendance and results." },
  { icon: GraduationCap, title: "Certificate", body: "Finish the course and download a verifiable certificate." },
];

/** Horizontal, scroll-driven timeline on desktop; a simple vertical list on phones. */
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
    <section ref={zone} id="journey" className="relative scroll-mt-10 lg:h-[340vh]">
      <div className="overflow-hidden py-24 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:py-0">
        <div className="aurora right-[-10%] top-[10%] h-96 w-96" style={{ background: "#ff6a3d", opacity: 0.2 }} />

        <div className="relative mx-auto w-full max-w-7xl px-5">
          <p className="eyebrow">How it works</p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <h2 data-split className="max-w-3xl text-[clamp(2rem,5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.035em]">
              From your first inquiry to your <span className="ember-text">certificate.</span>
            </h2>
            <Link href="/contact" className="btn-line">
              Start with an Inquiry <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="relative mt-12 lg:mt-16">
          {/* Progress line (desktop) */}
          <span className="absolute left-0 right-0 top-[2.1rem] hidden h-px bg-white/10 lg:block" />
          <span ref={line} className="ember-bg absolute left-0 right-0 top-[2.1rem] hidden h-px origin-left lg:block" style={{ transform: "scaleX(0)" }} />

          <div ref={track} className="flex flex-col gap-5 px-5 will-change-transform lg:flex-row lg:gap-8 lg:pl-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))]">
            {steps.map(({ icon: Icon, title, body }, i) => (
              <article
                key={title}
                data-step
                data-on="0"
                className="group/step relative shrink-0 lg:w-[23rem] lg:data-[on=0]:opacity-35 lg:transition-opacity lg:duration-500"
              >
                <span className="relative z-10 flex h-[4.2rem] w-[4.2rem] items-center justify-center rounded-full border border-white/15 bg-[#0d0a0c] text-[var(--ember-3)] transition-all duration-500 lg:group-data-[on=1]/step:border-[var(--ember-2)] lg:group-data-[on=1]/step:shadow-[0_0_40px_-6px_var(--ember-1)]">
                  <Icon size={24} />
                </span>
                <div className="glass relative mt-6 overflow-hidden rounded-3xl p-7">
                  <span className="outline-text pointer-events-none absolute -right-2 -top-6 font-display text-[7.5rem] font-extrabold leading-none">
                    {i + 1}
                  </span>
                  <p className="mono text-[11px] tracking-[0.2em] text-[var(--ember-3)]">STEP 0{i + 1}</p>
                  <h3 className="mt-3 text-2xl font-bold tracking-[-0.02em]">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60">{body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
