import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { StoryZone } from "@/components/site/StoryZone";
import { CourseDeck } from "@/components/site/CourseDeck";
import { PathFinder } from "@/components/site/PathFinder";
import { ExplodedIso } from "@/components/site/ExplodedIso";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Journey } from "@/components/site/Journey";
import { Portal } from "@/components/site/Portal";

const tools = ["Autodesk Revit", "Navisworks", "AutoCAD", "Dynamo", "BIM 360 / ACC", "Revit MEP", "DIALux", "HAP"];

const notes = [
  {
    title: "One building, start to finish",
    body: "Each module adds to the same project: you model it, coordinate it and take out the drawings yourself, the way a design office does.",
    color: "#ff8a5c",
  },
  {
    title: "Small batches, fixed timings",
    body: "Seats are limited in every batch, so the trainer has time to open your file and correct your model, not only the demo one.",
    color: "#38d6ff",
  },
  {
    title: "Tested after every module",
    body: "A timed test and a reviewed assignment close each module. You see what you have not understood before the next one starts.",
    color: "#ffc247",
  },
  {
    title: "A certificate that can be checked",
    body: "Every certificate carries a number. Anyone who has the number can open it on this site and see that it is genuine.",
    color: "#4ade80",
  },
];

const glow = (color: string, opacity = 0.2) => ({ "--glow": color, opacity }) as React.CSSProperties;

export default async function HomePage() {
  const courses = await db.course.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });
  const find = (...words: string[]) => {
    const hit = courses.find((c) => words.some((w) => `${c.discipline} ${c.title}`.toLowerCase().includes(w)));
    return hit ? `/courses/${hit.slug}` : "/courses";
  };

  return (
    <>
      {/* Intro */}
      <div className="intro" aria-hidden="true">
        <div className="intro-word">
          {"BIMyug".split("").map((ch, i) => (
            <span key={i} style={{ animationDelay: `${0.07 * i}s`, color: i > 2 ? "#ff6a3d" : undefined }}>
              {ch}
            </span>
          ))}
        </div>
        <span className="intro-bar" />
      </div>

      <StoryZone
        links={{
          architecture: find("architecture"),
          structure: find("structure", "civil"),
          mep: find("electrical", "mechanical", "hvac"),
          coordination: find("coordination", "mep"),
        }}
      />

      {/* Software */}
      <section className="ink relative overflow-hidden border-y border-[var(--rule)] py-8" aria-label="Software taught">
        <div className="marquee">
          {[...tools, ...tools].map((tool, i) => (
            <span
              key={i}
              className={`display flex items-center gap-9 pr-9 text-[clamp(2rem,4.4vw,3.8rem)] ${i % 2 ? "outline-text" : ""}`}
              aria-hidden={i >= tools.length}
            >
              {tool}
              <i className="h-2.5 w-2.5 rounded-full bg-[#ff5a36] shadow-[0_0_16px_#ff5a36]" />
            </span>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section className="ink relative overflow-hidden py-24 lg:py-36">
        <div className="glow -left-60 top-0 h-[44rem] w-[44rem]" style={glow("#ff3b2f", 0.2)} />
        <div className="glow -right-60 bottom-0 h-[40rem] w-[40rem]" style={glow("#38d6ff", 0.12)} />
        <div className="relative mx-auto max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>Programs</b>
            </span>
            <span className="hidden sm:inline">{String(courses.length).padStart(2, "0")} courses</span>
          </div>
          <div className="mb-14 mt-8 flex flex-wrap items-end justify-between gap-6">
            <h2 data-split className="d2 max-w-3xl">
              A program for every <span className="accent">discipline on the job.</span>
            </h2>
            <Link href="/courses" className="btn-outline">
              All courses <ArrowRight size={16} />
            </Link>
          </div>
          <CourseDeck courses={courses.slice(0, 6)} />
        </div>
      </section>

      {/* Find your path */}
      <section className="paper-2 relative overflow-hidden border-y border-[var(--rule)] py-24 lg:py-36">
        <div className="drafting absolute inset-0" style={{ maskImage: "radial-gradient(ellipse at 20% 40%, #000, transparent 65%)" }} />
        <div className="relative mx-auto max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>Your route</b>
            </span>
            <span className="hidden sm:inline">Pick your background</span>
          </div>
          <h2 data-split className="d2 mb-14 mt-8 max-w-3xl">
            Start from the degree <span className="accent">you already hold.</span>
          </h2>
          <PathFinder courses={courses.map((c) => ({ slug: c.slug, title: c.title, discipline: c.discipline, duration: c.duration }))} />
        </div>
      </section>

      {/* Why BIMyug */}
      <section className="ink relative overflow-hidden py-24 lg:py-36">
        <div className="glow -right-40 top-20 h-[38rem] w-[38rem]" style={glow("#ff7a1a", 0.16)} />
        <div className="relative mx-auto max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>How we teach</b>
            </span>
            <span className="hidden sm:inline">Why BIMyug</span>
          </div>
          <div className="mt-8 grid gap-x-14 gap-y-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 data-split className="d2">
                You learn on a building, <span className="accent">not on slides.</span>
              </h2>
              <div className="glass mt-10" style={{ "--c": "#f5f6fa" } as React.CSSProperties}>
                <ExplodedIso className="aspect-[262/226] w-full" />
                <p className="tag border-t border-[var(--rule)] px-5 py-3.5">
                  <span className="hidden lg:inline">Move across the figure to open the model</span>
                  <span className="lg:hidden">Scroll to open the model</span>
                </p>
              </div>
            </div>
            <ol className="grid gap-5 lg:pt-2">
              {notes.map((n, i) => (
                <li
                  key={n.title}
                  data-reveal
                  style={{ "--c": n.color } as React.CSSProperties}
                  className="ccard group !flex-row gap-5 p-6 sm:gap-7 sm:p-8"
                >
                  <span className="display text-6xl leading-none sm:text-7xl" style={{ color: "var(--c)", textShadow: "0 0 36px color-mix(in srgb, var(--c) 60%, transparent)" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-2xl">{n.title}</h3>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--muted)]">{n.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Portal />
      <Journey />

      {/* Inquiry */}
      <section className="ink relative overflow-hidden border-t border-[var(--rule)] py-24 lg:py-36">
        <div className="horizon" aria-hidden="true">
          <span className="sun" />
          <span className="floor" />
          <span className="line" />
        </div>
        <div className="relative mx-auto max-w-7xl px-5">
          <div className="grid items-center gap-14 lg:grid-cols-[1fr_0.95fr]">
            <div>
              <div className="sheet">
                <span>
                  <b>Talk to us</b>
                </span>
              </div>
              <h2 data-split className="d1 mt-8">
                Not sure which course <span className="accent">fits you?</span>
              </h2>
              <p data-reveal className="mt-7 max-w-md text-lg leading-relaxed text-[var(--muted)]">
                Leave your number. A counsellor asks about your degree and experience, then suggests a program and a batch.
              </p>
              <div data-reveal className="mt-10 grid max-w-lg gap-3 sm:grid-cols-2">
                {[
                  { icon: Phone, label: "Call us", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}`, color: "#4ade80" },
                  { icon: Mail, label: "Write to us", value: site.email, href: `mailto:${site.email}`, color: "#38d6ff" },
                ].map(({ icon: Icon, label, value, href, color }) => (
                  <a key={label} href={href} className="glass group flex items-center gap-3.5 !rounded-2xl p-4 transition-transform hover:-translate-y-1">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: `${color}26`, color }}>
                      <Icon size={18} />
                    </span>
                    <span className="min-w-0">
                      <span className="tag block">{label}</span>
                      <span className="mt-0.5 block truncate text-[15px] font-bold text-white">{value}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
            <div data-reveal>
              <InquiryForm courses={courses.map((c) => ({ id: c.id, title: c.title }))} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
