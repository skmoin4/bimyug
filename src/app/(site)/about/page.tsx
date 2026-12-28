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
        aside={<Glyph kind="architecture" className="mx-auto h-80 w-auto" />}
      />

      <section className="paper border-t border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-5">
          <div className="grid border-l border-t border-[var(--rule-strong)] md:grid-cols-3">
            {values.map(({ title, body }, i) => (
              <div key={title} data-reveal className="border-b border-r border-[var(--rule-strong)] p-7 sm:p-9">
                <span className="display text-6xl text-[var(--accent)]">{String(i + 1).padStart(2, "0")}</span>
                <h2 className="d3 mt-8">{title}</h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="redblock py-16 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-8 px-5">
          <div>
            <p className="tag">Next step</p>
            <h2 className="d2 mt-3">Talk to a counsellor.</h2>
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
