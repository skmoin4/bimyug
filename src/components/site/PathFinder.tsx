"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Glyph, disciplineStyle, type GlyphKind } from "./Glyph";
import { disciplineColor } from "./CourseDeck";

type Course = { slug: string; title: string; discipline: string; duration: string };

const tracks: { key: string; label: string; line: string; kinds: GlyphKind[]; roles: string[] }[] = [
  {
    key: "architect",
    label: "Architect",
    line: "You already design buildings. Learn to model them once and take every drawing out of that model.",
    kinds: ["architecture", "mep"],
    roles: ["BIM Modeller", "Revit Architect", "BIM Coordinator"],
  },
  {
    key: "civil",
    label: "Civil engineer",
    line: "Move from 2D structural drawings to a model with reinforcement, schedules and quantities in it.",
    kinds: ["structure", "mep"],
    roles: ["Structural BIM Modeller", "Rebar Detailer", "BIM Coordinator"],
  },
  {
    key: "mechanical",
    label: "Mechanical engineer",
    line: "Design the services that make a building work: cooling loads, ducts, pipes and fire protection.",
    kinds: ["mechanical", "plumbing", "mep"],
    roles: ["HVAC Design Engineer", "Plumbing & Fire Fighting Designer", "MEP Coordinator"],
  },
  {
    key: "electrical",
    label: "Electrical engineer",
    line: "Take a building from load calculation to lighting layouts, panel schedules and cable routes.",
    kinds: ["electrical", "mep"],
    roles: ["Electrical Design Engineer", "MEP Modeller", "MEP Coordinator"],
  },
];

/** "I am a ..." selector: pick your background, see the courses in order and the roles they lead to. */
export function PathFinder({ courses }: { courses: Course[] }) {
  const [on, setOn] = useState(0);
  const track = tracks[on];
  const path = track.kinds
    .map((kind) => courses.find((c) => disciplineStyle(c.discipline).kind === kind))
    .filter((c): c is Course => !!c);

  return (
    <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[0.9fr_1.1fr]">
      <div role="tablist" aria-label="Your background" className="flex flex-col">
        <p className="tag mb-4">I am a</p>
        {tracks.map((t, i) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={on === i}
            onClick={() => setOn(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
            className={`display group flex items-center gap-4 border-b border-[var(--rule)] py-4 text-left text-[clamp(1.9rem,4.2vw,3.6rem)] transition-all duration-300 ${
              on === i ? "pl-3 text-white" : "outline-text hover:pl-2"
            }`}
          >
            <i className={`h-2.5 w-2.5 shrink-0 rounded-full bg-[#ff5a36] shadow-[0_0_16px_#ff5a36] transition-transform duration-300 ${on === i ? "scale-100" : "scale-0"}`} />
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="glass p-6 sm:p-8">
        <div key={track.key} className="hero-rise">
          <p className="text-lg leading-relaxed text-[var(--fg)]">{track.line}</p>

          <p className="tag mt-8">Your route</p>
          <ol className="mt-4 space-y-3">
            {path.map((c, i) => {
              const kind = disciplineStyle(c.discipline).kind;
              return (
                <li key={c.slug} style={{ "--c": disciplineColor[kind] } as React.CSSProperties}>
                  <Link
                    href={`/courses/${c.slug}`}
                    className="group flex items-center gap-4 rounded-2xl border border-[var(--rule)] bg-white/[0.03] p-3 pr-5 transition-colors hover:border-[color-mix(in_srgb,var(--c)_60%,transparent)] hover:bg-white/[0.06]"
                  >
                    <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-black/40">
                      <Glyph kind={kind} className="h-14 w-auto" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="tag block" style={{ color: "var(--c)" }}>
                        Step {i + 1} · {c.duration}
                      </span>
                      <span className="display mt-1 block truncate text-xl">{c.title}</span>
                    </span>
                    <ArrowUpRight size={18} className="shrink-0 text-[var(--faint)] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                  </Link>
                </li>
              );
            })}
          </ol>

          <p className="tag mt-8">Roles on this track</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {track.roles.map((r) => (
              <li key={r} className="chip !px-4 !py-2 !text-[0.72rem] !text-white">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
