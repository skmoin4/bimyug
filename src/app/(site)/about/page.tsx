import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Hammer, Target } from "lucide-react";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/site/PageHeader";
import { Glyph } from "@/components/site/Glyph";
import { Magnetic, Spotlight } from "@/components/site/Interactive";

export const metadata: Metadata = { title: "About" };

const values = [
  {
    icon: Target,
    title: "Our focus",
    body: "Architecture, engineering and construction (AEC) professionals who want to work on BIM and MEP design projects.",
    accent: "#ff7a59",
  },
  {
    icon: Hammer,
    title: "How we teach",
    body: "Trainers take you through a building project step by step: modelling, coordination, documentation and review.",
    accent: "#38d6ff",
  },
  {
    icon: Compass,
    title: "Where it leads",
    body: "You finish with project work you can show, tested skills on industry software and a course certificate.",
    accent: "#ffc247",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title={
          <>
            One-stop institute for <span className="ember-text">AEC excellence.</span>
          </>
        }
        body={`${site.name} was previously known as Design & Draft Engineers. We train students and working professionals in BIM and MEP design.`}
        aside={<Glyph kind="architecture" accent="#ff6a3d" className="glyph-float mx-auto h-80 w-auto" />}
      />
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map(({ icon: Icon, title, body, accent }) => (
            <div key={title} data-reveal>
              <Spotlight tilt={5} className="course-card h-full p-8" style={{ "--accent": accent } as React.CSSProperties}>
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ color: accent, background: `${accent}1f`, boxShadow: `0 0 30px -8px ${accent}` }}
                >
                  <Icon size={22} />
                </span>
                <h2 className="mt-7 text-2xl font-bold tracking-[-0.02em]">{title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{body}</p>
              </Spotlight>
            </div>
          ))}
        </div>

        <div data-reveal className="ember-bg relative mt-16 overflow-hidden rounded-[2rem] p-10 sm:p-14">
          <div className="fine-grid absolute inset-0 opacity-60" />
          <div className="relative flex flex-wrap items-center justify-between gap-8">
            <div>
              <h2 className="text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">Talk to a counsellor</h2>
              <p className="mt-3 text-white/85">Get the syllabus, batch timings and fee details for your course.</p>
            </div>
            <Magnetic>
              <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 font-semibold text-[#b81c15] transition-transform hover:scale-105">
                Enquire Now <ArrowRight size={18} />
              </Link>
            </Magnetic>
          </div>
        </div>
      </section>
    </>
  );
}
