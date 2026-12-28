import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { StoryZone } from "@/components/site/StoryZone";
import { CourseSchedule } from "@/components/site/CourseSchedule";
import { ExplodedIso } from "@/components/site/ExplodedIso";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Journey } from "@/components/site/Journey";
import { Portal } from "@/components/site/Portal";

const tools = ["Autodesk Revit", "Navisworks", "AutoCAD", "Dynamo", "BIM 360 / ACC", "Revit MEP", "DIALux", "HAP"];

const notes = [
  {
    title: "One building, start to finish",
    body: "Each module adds to the same project: you model it, coordinate it and take out the drawings yourself, the way a design office does.",
  },
  {
    title: "Small batches, fixed timings",
    body: "Seats are limited in every batch, so the trainer has time to open your file and correct your model, not only the demo one.",
  },
  {
    title: "Tested after every module",
    body: "A timed test and a reviewed assignment close each module. You see what you have not understood before the next one starts.",
  },
  {
    title: "A certificate that can be checked",
    body: "Every certificate carries a number. Anyone who has the number can open it on this site and see that it is genuine.",
  },
];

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
            <span key={i} style={{ animationDelay: `${0.07 * i}s`, color: i > 2 ? "#ff4b3a" : undefined }}>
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
      <section className="ink relative overflow-hidden border-y border-[var(--rule)] py-7" aria-label="Software taught">
        <div className="marquee">
          {[...tools, ...tools].map((tool, i) => (
            <span key={i} className="display flex items-center gap-8 pr-8 text-[clamp(1.8rem,3.6vw,3rem)]" aria-hidden={i >= tools.length}>
              {tool}
              <i className="mono text-base not-italic text-[var(--accent)]">+</i>
            </span>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section className="paper relative py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>A-101</b>&nbsp;&nbsp;Course schedule
            </span>
            <span className="hidden sm:inline">
              {String(courses.length).padStart(2, "0")} programs
            </span>
          </div>
          <div className="mb-14 mt-8 flex flex-wrap items-end justify-between gap-6">
            <h2 data-split className="d2 max-w-3xl">
              A program for every <span className="accent">discipline on the job.</span>
            </h2>
            <Link href="/courses" className="btn-outline">
              All courses <ArrowRight size={16} />
            </Link>
          </div>
          <CourseSchedule courses={courses.slice(0, 6)} />
        </div>
      </section>

      {/* Why BIMyug */}
      <section className="paper relative border-t border-[var(--rule)] py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>G-001</b>&nbsp;&nbsp;General notes
            </span>
            <span className="hidden sm:inline">How we teach</span>
          </div>
          <div className="mt-8 grid gap-x-16 gap-y-14 lg:grid-cols-[1.05fr_1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 data-split className="d2">
                You learn on a building, <span className="accent">not on slides.</span>
              </h2>
              <div className="frame mt-10">
                <ExplodedIso className="aspect-[262/226] w-full" />
                <p className="tag border-t border-[var(--rule)] px-4 py-3">
                  <span className="hidden lg:inline">Move across the figure to open the model</span>
                  <span className="lg:hidden">Scroll to open the model</span>
                </p>
              </div>
            </div>
            <ol className="lg:pt-3">
              {notes.map((n, i) => (
                <li key={n.title} data-reveal className="grid grid-cols-[3.5rem_1fr] gap-x-4 border-t border-[var(--rule-strong)] py-8 sm:grid-cols-[5.5rem_1fr]">
                  <span className="display text-5xl text-[var(--accent)] sm:text-6xl">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="d3">{n.title}</h3>
                    <p className="mt-3 max-w-md text-base leading-relaxed text-[var(--muted)]">{n.body}</p>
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
      <section className="redblock relative overflow-hidden py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <div className="sheet">
            <span>
              <b>C-501</b>&nbsp;&nbsp;Inquiry
            </span>
            <span className="hidden sm:inline">Reply by phone</span>
          </div>
          <div className="mt-8 grid items-start gap-14 lg:grid-cols-2">
            <div>
              <h2 data-split className="d1">
                Not sure which course fits you?
              </h2>
              <p data-reveal className="mt-7 max-w-md text-lg leading-relaxed text-[var(--muted)]">
                Leave your number. A counsellor asks about your degree and experience, then suggests a program and a batch.
              </p>
              <div data-reveal className="mt-12 border-t border-[var(--rule)] pt-5">
                <p className="tag">Or call</p>
                <p className="display mt-2 text-5xl">{site.phone}</p>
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
