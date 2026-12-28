"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Pickbox } from "./Interactive";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Wrapper for the public site: theme scope, smooth scrolling, the pickbox pointer and
 * the scroll-driven animations declared with data attributes:
 *   data-reveal        fade/slide in
 *   data-split         headline revealed line by line from a mask
 *   data-draw          line figure that draws itself when it enters the screen
 *   data-progress      vertical line that fills with scroll
 *   data-count="n"     counts up to n
 */
export function Motion({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add("js-reveal");

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      document.documentElement.classList.remove("js-reveal");
    };
  }, []);

  // Re-scan for animation targets on every client-side navigation.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 90%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out", stagger: 0.07, overwrite: true }),
      });

      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 0.9,
              ease: "power4.out",
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-draw]").forEach((el) => {
        const lines = el.querySelectorAll(".draw");
        if (!lines.length) return;
        gsap.to(lines, {
          strokeDashoffset: 0,
          duration: 1.3,
          ease: "power2.inOut",
          stagger: { each: 0.035, from: "start" },
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-progress]").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top 70%", end: "bottom 60%", scrub: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const end = Number(el.dataset.count) || 0;
        const value = { n: 0 };
        gsap.to(value, {
          n: end,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(value.n));
          },
        });
      });
    }, root);

    return () => ctx.revert();
  }, [pathname]);

  return (
    <div ref={root} className={`site flex min-h-screen flex-1 flex-col ${className}`}>
      <Pickbox />
      {children}
    </div>
  );
}
