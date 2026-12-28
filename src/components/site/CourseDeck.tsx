import Link from "next/link";
import { ArrowUpRight, Clock, MonitorPlay } from "lucide-react";
import { Glyph, disciplineStyle, type GlyphKind } from "./Glyph";
import { Tilt } from "./Interactive";

export type CourseRow = {
  slug: string;
  title: string;
  discipline: string;
  tagline: string;
  duration: string;
  mode: string;
  tools?: unknown;
};

/** The light each discipline is shown in, across cards, chips and figures. */
export const disciplineColor: Record<GlyphKind, string> = {
  architecture: "#ff8a5c",
  structure: "#c9d4ff",
  electrical: "#ffc247",
  mechanical: "#38d6ff",
  plumbing: "#4ade80",
  mep: "#ff5a6e",
};

/** Courses as a deck of cards that tilt toward the pointer and glow in their discipline's colour. */
export function CourseDeck({ courses }: { courses: CourseRow[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {courses.map((course, i) => {
        const { kind } = disciplineStyle(course.discipline);
        const tools = Array.isArray(course.tools) ? (course.tools as string[]).slice(0, 3) : [];
        return (
          <li key={course.slug} data-reveal style={{ "--c": disciplineColor[kind] } as React.CSSProperties}>
            <Tilt className="h-full">
              <Link href={`/courses/${course.slug}`} data-cursor="OPEN" className="ccard group">
                <div className="relative h-56 overflow-hidden">
                  <div className="drafting absolute inset-0" style={{ maskImage: "radial-gradient(closest-side, #000, transparent)" }} />
                  <span
                    aria-hidden="true"
                    className="display absolute -right-2 -top-6 text-[9rem] leading-none text-white/[0.04] transition-colors duration-500 group-hover:text-white/[0.08]"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <Glyph kind={kind} className="lift-2 absolute inset-0 m-auto h-48 w-auto transition-transform duration-500 group-hover:scale-110" />
                </div>

                <div className="lift flex flex-1 flex-col px-7 pb-7">
                  <span className="chip self-start" style={{ color: "var(--c)", borderColor: "color-mix(in srgb, var(--c) 40%, transparent)" }}>
                    <i className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--c)", boxShadow: "0 0 10px var(--c)" }} />
                    {course.discipline}
                  </span>
                  <h3 className="mt-4 text-[1.65rem] leading-[1.05]">{course.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{course.tagline}</p>
                  {tools.length > 0 && (
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {tools.map((tool) => (
                        <li key={tool} className="chip">
                          {tool}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-4 pt-7">
                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-[var(--muted)]">
                      <span className="flex items-center gap-1.5">
                        <Clock size={14} style={{ color: "var(--c)" }} /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <MonitorPlay size={14} style={{ color: "var(--c)" }} /> {course.mode}
                      </span>
                    </div>
                    <span className="go">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>
                </div>
              </Link>
            </Tilt>
          </li>
        );
      })}
    </ul>
  );
}
