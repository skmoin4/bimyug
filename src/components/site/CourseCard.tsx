import Link from "next/link";
import { ArrowUpRight, Clock, MonitorPlay } from "lucide-react";
import { Spotlight } from "./Interactive";
import { Glyph, disciplineStyle } from "./Glyph";

export type CourseCardData = {
  slug: string;
  title: string;
  discipline: string;
  tagline: string;
  duration: string;
  mode: string;
  tools?: unknown;
};

export function CourseCard({ course, index }: { course: CourseCardData; index: number }) {
  const { kind, accent } = disciplineStyle(course.discipline);
  const tools = Array.isArray(course.tools) ? (course.tools as string[]).slice(0, 3) : [];

  return (
    <div data-reveal className="h-full">
      <Spotlight className="course-card group h-full" style={{ "--accent": accent } as React.CSSProperties}>
        <Link href={`/courses/${course.slug}`} data-cursor="VIEW" className="relative flex h-full flex-col overflow-hidden rounded-[inherit] p-6 sm:p-7">
          {/* Illustration stage */}
          <div className="relative -mx-2 h-52 overflow-hidden rounded-2xl" style={{ transform: "translateZ(30px)" }}>
            <div
              className="absolute inset-0 opacity-60"
              style={{ background: `radial-gradient(60% 70% at 50% 60%, ${accent}33, transparent 70%)` }}
            />
            <div className="fine-grid absolute inset-0 opacity-70" />
            <Glyph kind={kind} accent={accent} className="glyph-float absolute inset-0 m-auto h-[94%] w-auto transition-transform duration-700 group-hover:scale-110" />
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <span className="mono text-[11px] tracking-[0.2em] text-white/45">{String(index + 1).padStart(2, "0")}</span>
            <span
              className="mono rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em]"
              style={{ color: accent, borderColor: `${accent}55`, background: `${accent}14` }}
            >
              {course.discipline}
            </span>
          </div>

          <h3 className="mt-4 text-[1.4rem] font-bold leading-tight tracking-[-0.02em]">{course.title}</h3>
          <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/55">{course.tagline}</p>

          {tools.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {tools.map((tool) => (
                <span key={tool} className="mono rounded-md bg-white/[0.06] px-2 py-1 text-[10px] text-white/60">
                  {tool}
                </span>
              ))}
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/60">
              <span className="flex items-center gap-1.5">
                <Clock size={14} style={{ color: accent }} />
                {course.duration}
              </span>
              <span className="flex items-center gap-1.5">
                <MonitorPlay size={14} style={{ color: accent }} />
                {course.mode}
              </span>
            </div>
            <span
              className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 transition-all duration-500 group-hover:rotate-45 group-hover:border-transparent group-hover:text-black"
            >
              <span className="absolute h-10 w-10 scale-0 rounded-full transition-transform duration-500 group-hover:scale-100" style={{ background: accent }} />
              <ArrowUpRight size={18} className="relative" />
            </span>
          </div>
        </Link>
      </Spotlight>
    </div>
  );
}
