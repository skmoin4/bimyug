import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/site/PageHeader";
import { Glyph } from "@/components/site/Glyph";

export const metadata: Metadata = { title: "About" };

const values = [
  {
    title: "Who we teach",
    body: "Architects and civil, mechanical and electrical engineers, students and working professionals, who want to work on BIM and MEP design projects.",
  },
  {
    title: "How we teach",
    body: "A trainer takes you through one building project step by step: modelling, coordination, documentation and review.",
  },
  {
    title: "What you leave with",
    body: "Project work you can show in an interview, tested skill on the software design offices use, and a certificate that can be verified.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        sheet="G-100"
        eyebrow="About"
        title={
          <>
            One institute for the <span className="accent">whole AEC model.</span>
          </>
        }
        body={`${site.name} was previously known as Design & Draft Engineers. We train students and working professionals in BIM and MEP design.`}
        aside={
          <div className="float">
            <Glyph kind="architecture" className="mx-auto h-80 w-auto" />
          </div>
        }
      />

      <section className="paper border-t border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="grid gap-6 md:grid-cols-3">
            {values.map(({ title, body }, i) => (
              <div
                key={title}
                data-reveal
                style={{ "--c": ["#ff8a5c", "#38d6ff", "#ffc247"][i % 3] } as React.CSSProperties}
                className="ccard p-7 sm:p-9"
              >
                <span className="display text-7xl" style={{ color: "var(--c)", textShadow: "0 0 36px color-mix(in srgb, var(--c) 60%, transparent)" }}>{String(i + 1).padStart(2, "0")}</span>
                <h2 className="d3 mt-8">{title}</h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ink relative overflow-hidden border-t border-[var(--rule)] py-24 lg:py-32">
        <div className="horizon" aria-hidden="true">
          <span className="sun" />
          <span className="floor" />
          <span className="line" />
        </div>
        <div className="relative mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-8 px-5">
          <div>
            <p className="tag">Next step</p>
            <h2 className="d2 mt-3">
              Talk to a <span className="accent">counsellor.</span>
            </h2>
            <p className="mt-4 max-w-md text-lg text-[var(--muted)]">Get the syllabus, batch timings and fee for your course.</p>
          </div>
          <Link href="/contact" className="btn-solid">
            Send an inquiry <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
