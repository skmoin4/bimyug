"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Glyph, disciplineStyle } from "./Glyph";

export type CourseRow = {
  slug: string;
  title: string;
  discipline: string;
  tagline: string;
  duration: string;
  mode: string;
  tools?: unknown;
};

/**
 * Courses laid out the way a drawing set lists its sheets: a schedule on the left and,
 * on wide screens, the figure and notes for whichever row is under the pointer.
 */
export function CourseSchedule({ courses }: { courses: CourseRow[] }) {
  const [active, setActive] = useState(0);
  const current = courses[Math.min(active, courses.length - 1)];
  if (!current) return null;

  const style = disciplineStyle(current.discipline);
  const tools = Array.isArray(current.tools) ? (current.tools as string[]) : [];

  return (
    <div className="grid gap-x-16 lg:grid-cols-[1.3fr_1fr]">
      <div>
        <div className="tag hidden grid-cols-[4.5rem_1fr_9rem_2rem] gap-4 border-b border-[var(--rule-strong)] pb-3 sm:grid">
          <span>Sheet</span>
          <span>Program</span>
          <span>Duration</span>
          <span />
        </div>
        <ul>
          {courses.map((course, i) => {
            const s = disciplineStyle(course.discipline);
            return (
              <li key={course.slug} data-reveal>
                <Link
                  href={`/courses/${course.slug}`}
                  data-cursor="OPEN"
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`sched-row grid-cols-[1fr_auto] sm:grid-cols-[4.5rem_1fr_9rem_2rem] ${active === i ? "on" : ""}`}
                >
                  <span className="mono hidden text-xs text-[var(--faint)] sm:block">
                    {s.code}-{String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span className="tag flex items-center gap-2">
                      {s.swatch && <i className="h-2 w-2" style={{ background: s.swatch }} />}
                      {course.discipline}
                    </span>
                    <span className="display d3 mt-2 block">{course.title}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-[var(--muted)] lg:hidden">{course.tagline}</span>
                    <span className="mono mt-2 block text-xs text-[var(--faint)] sm:hidden">
                      {course.duration} · {course.mode}
                    </span>
                  </span>
                  <span className="mono hidden text-xs text-[var(--muted)] sm:block">
                    {course.duration}
                    <span className="mt-1 block text-[var(--faint)]">{course.mode}</span>
                  </span>
                  <ArrowUpRight size={20} className="go" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <aside className="hidden lg:block" aria-hidden="true">
        <div className="sticky top-24">
        <div className="frame p-6">
          <div className="tag flex justify-between">
            <span>
              Fig. {style.code}-{String(active + 1).padStart(2, "0")}
            </span>
            <span>Isometric · NTS</span>
          </div>
          <div key={current.slug} className="fig-in relative mt-2 aspect-[5/4]">
            <Glyph kind={style.kind} className="absolute inset-0 h-full w-full" />
          </div>
          <div className="rule-t pt-4">
            <p className="text-sm leading-relaxed text-[var(--muted)]">{current.tagline}</p>
            {tools.length > 0 && (
              <p className="mono mt-4 text-[11px] leading-relaxed tracking-[0.04em] text-[var(--faint)]">{tools.join("  /  ")}</p>
            )}
          </div>
        </div>
        </div>
      </aside>
    </div>
  );
}
