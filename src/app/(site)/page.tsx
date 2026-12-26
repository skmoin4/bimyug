import Link from "next/link";
import { ArrowRight, Award, BookOpenCheck, FolderKanban, Users } from "lucide-react";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { StoryZone } from "@/components/site/StoryZone";
import { CourseCard } from "@/components/site/CourseCard";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Journey } from "@/components/site/Journey";
import { Portal } from "@/components/site/Portal";
import { Magnetic, Spotlight } from "@/components/site/Interactive";

const tools = ["Autodesk Revit", "Navisworks", "AutoCAD", "Dynamo", "BIM 360 / ACC", "Revit MEP", "DIALux", "HAP"];

const reasons = [
  {
    icon: FolderKanban,
    title: "Project-based learning",
    body: "Every module ends in modelling and coordination work on a building, so you practise the way a design office works.",
    accent: "#ff7a59",
  },
  {
    icon: Users,
    title: "Small, focused batches",
    body: "Fixed batch timings with limited seats, so every learner gets attention from the trainer.",
    accent: "#38d6ff",
  },
  {
    icon: BookOpenCheck,
    title: "Tests and assignments",
    body: "Regular tests and reviewed assignments show where you stand before you move to the next module.",
    accent: "#ffc247",
  },
  {
    icon: Award,
    title: "Verifiable certificate",
    body: "Complete the course and download a certificate that anyone can verify online.",
    accent: "#4ade80",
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
      {/* Intro loader */}
      <div className="intro" aria-hidden="true">
        <div className="intro-word">
          {"BIMyug".split("").map((ch, i) => (
            <span key={i} className={i > 2 ? "ember-text" : ""} style={{ animationDelay: `${0.08 * i}s` }}>
              {ch}
            </span>
          ))}
        </div>
        <span className="intro-bar ember-bg" />
      </div>

      <StoryZone
        links={{
          architecture: find("architecture"),
          structure: find("structure", "civil"),
          mep: find("electrical", "mechanical", "hvac"),
          coordination: find("coordination", "mep"),
        }}
      />

      {/* Software marquee */}
      <section className="relative overflow-hidden border-y border-white/10 py-10" aria-label="Software taught">
        <div className="marquee">
          {[...tools, ...tools].map((tool, i) => (
            <span key={i} className={`flex items-center gap-10 pr-10 font-display text-[clamp(2rem,5vw,4.4rem)] font-extrabold tracking-[-0.03em] ${i % 2 ? "outline-text" : "text-white"}`}>
              {tool}
              <i className="ember-bg h-3 w-3 rotate-45" />
            </span>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="aurora right-[-6%] top-[4%] h-[30rem] w-[30rem]" style={{ background: "#ff3d2e", opacity: 0.2 }} />
        <div className="relative mx-auto max-w-7xl px-5">
          <p className="eyebrow">Our courses</p>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
            <h2 data-split className="max-w-3xl text-[clamp(2rem,5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.035em]">
              A program for every <span className="ember-text">AEC discipline.</span>
            </h2>
            <Magnetic>
              <Link href="/courses" className="btn-line">
                View all courses <ArrowRight size={16} />
              </Link>
            </Magnetic>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.slice(0, 6).map((course, i) => (
              <CourseCard key={course.id} course={course} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Why BIMyug */}
      <section className="relative border-y border-white/10 bg-white/[0.015] py-24 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[1fr_1.25fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow">Why BIMyug</p>
            <h2 data-split className="mt-5 text-[clamp(2rem,4.6vw,3.8rem)] font-bold leading-[1.03] tracking-[-0.035em]">
              Training built around <span className="ember-text">real project work.</span>
            </h2>
            <p data-reveal className="mt-6 max-w-md text-base leading-relaxed text-white/60">
              You learn on a building, not on slides. By the end of the course you have modelled it, coordinated it and
              documented it yourself.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {reasons.map(({ icon: Icon, title, body, accent }, i) => (
              <div key={title} data-reveal className={i % 2 ? "sm:translate-y-10" : ""}>
                <Spotlight tilt={5} className="course-card h-full p-7" style={{ "--accent": accent } as React.CSSProperties}>
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{ color: accent, background: `${accent}1f`, boxShadow: `0 0 30px -8px ${accent}` }}
                  >
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-7 text-xl font-bold tracking-[-0.02em]">{title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/55">{body}</p>
                </Spotlight>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Portal />
      <Journey />

      {/* Inquiry */}
      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="aurora left-[5%] top-[10%] h-[26rem] w-[34rem]" style={{ background: "#ff2d2d", opacity: 0.35 }} />
        <div className="aurora bottom-[0%] right-[0%] h-[24rem] w-[30rem]" style={{ background: "#ff9a3d", opacity: 0.22, animationDelay: "-6s" }} />
        <div className="fine-grid absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Talk to us</p>
            <h2 data-split className="mt-5 text-[clamp(2.2rem,5.4vw,4.6rem)] font-bold leading-[1] tracking-[-0.04em]">
              Not sure which course <span className="ember-text">fits you?</span>
            </h2>
            <p data-reveal className="mt-6 max-w-md text-base leading-relaxed text-white/65">
              Leave your number. A counsellor will understand your background and suggest the right program and batch.
            </p>
            <div data-reveal className="mt-10">
              <p className="mono text-[11px] tracking-[0.2em] text-white/45">OR CALL US DIRECTLY</p>
              <p className="mt-2 font-display text-3xl font-bold tracking-[-0.02em]">{site.phone}</p>
            </div>
          </div>
          <div data-reveal>
            <InquiryForm courses={courses.map((c) => ({ id: c.id, title: c.title }))} />
          </div>
        </div>
      </section>
    </>
  );
}
