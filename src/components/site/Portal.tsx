import { Award, CalendarDays, CheckCircle2, FileText, PlayCircle, Video } from "lucide-react";
import { Spotlight } from "./Interactive";

/**
 * Animated preview of the student portal. The figures shown are sample screen content
 * that illustrates the features, not statistics about the institute.
 */
export function Portal() {
  const bars = [62, 78, 55, 90, 84];

  return (
    <section className="relative overflow-hidden py-24 lg:py-32">
      <div className="aurora left-[-8%] top-[20%] h-[28rem] w-[28rem]" style={{ background: "#ff2d6f", opacity: 0.18 }} />

      <div className="relative mx-auto max-w-7xl px-5">
        <p className="eyebrow">Your student account</p>
        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <h2 data-split className="max-w-3xl text-[clamp(2rem,5vw,4.2rem)] font-bold leading-[1.02] tracking-[-0.035em]">
            One login for your <span className="ember-text">whole course.</span>
          </h2>
          <p data-reveal className="max-w-sm text-base leading-relaxed text-white/60">
            Classes, study material, tests, fees and your certificate live in one place, on your phone or laptop.
          </p>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-6 lg:grid-rows-2">
          {/* Live class */}
          <div data-reveal className="lg:col-span-3">
            <Spotlight tilt={3} className="course-card h-full p-7" style={{ "--accent": "#ff4a3d" } as React.CSSProperties}>
              <div className="flex items-center justify-between">
                <span className="mono flex items-center gap-2 text-[11px] tracking-[0.2em] text-white/60">
                  <i className="live-dot h-2 w-2 rounded-full bg-[#ff3d2e]" /> LIVE CLASS
                </span>
                <Video size={18} className="text-white/40" />
              </div>
              <h3 className="mt-6 text-2xl font-bold tracking-[-0.02em]">Join live classes in one tap</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-white/55">
                Your timetable shows every online and classroom session of your batch, with the join link ready when class starts.
              </p>
              <div className="mt-7 space-y-2.5">
                {[
                  { t: "Lighting design in DIALux", d: "Today · 1:00 PM", live: true },
                  { t: "Cable sizing & voltage drop", d: "Tomorrow · 1:00 PM", live: false },
                ].map((row) => (
                  <div key={row.t} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 p-4">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-[var(--ember-3)]">
                      <CalendarDays size={18} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{row.t}</span>
                      <span className="mono text-[11px] text-white/45">{row.d}</span>
                    </span>
                    {row.live ? (
                      <span className="ember-bg rounded-full px-4 py-1.5 text-xs font-semibold">Join</span>
                    ) : (
                      <span className="mono text-[10px] tracking-[0.14em] text-white/35">UPCOMING</span>
                    )}
                  </div>
                ))}
              </div>
            </Spotlight>
          </div>

          {/* Attendance ring */}
          <div data-reveal className="lg:col-span-1">
            <Spotlight tilt={3} className="course-card flex h-full flex-col items-center justify-center p-7 text-center" style={{ "--accent": "#4ade80" } as React.CSSProperties}>
              <div className="relative h-28 w-28">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,.1)" strokeWidth="8" fill="none" />
                  <circle cx="50" cy="50" r="42" stroke="#4ade80" strokeWidth="8" strokeLinecap="round" fill="none" pathLength={100} strokeDasharray="92 100" style={{ filter: "drop-shadow(0 0 8px #4ade80aa)" }} />
                </svg>
                <span className="absolute inset-0 grid place-items-center font-display text-2xl font-bold">
                  <span>
                    <span data-count="92">92</span>%
                  </span>
                </span>
              </div>
              <p className="mt-5 text-sm font-semibold">Attendance</p>
              <p className="mono mt-1 text-[10px] tracking-[0.14em] text-white/40">TRACKED PER CLASS</p>
            </Spotlight>
          </div>

          {/* Test scores */}
          <div data-reveal className="lg:col-span-2">
            <Spotlight tilt={3} className="course-card flex h-full flex-col p-7" style={{ "--accent": "#ffc247" } as React.CSSProperties}>
              <p className="mono text-[11px] tracking-[0.2em] text-white/60">TESTS</p>
              <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">See your score the moment you submit</h3>
              <div className="mt-auto flex h-36 items-end gap-3 pt-6">
                {bars.map((h, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                    <span className="w-full rounded-t-lg" style={{ height: `${h * 0.8}%`, background: `linear-gradient(180deg, #ffc247, #ff6a3d${i === 3 ? "" : "55"})` }} />
                    <span className="mono text-[10px] text-white/40">M{i + 1}</span>
                  </div>
                ))}
              </div>
            </Spotlight>
          </div>

          {/* Study material */}
          <div data-reveal className="lg:col-span-2">
            <Spotlight tilt={3} className="course-card h-full p-7" style={{ "--accent": "#38d6ff" } as React.CSSProperties}>
              <p className="mono text-[11px] tracking-[0.2em] text-white/60">STUDY MATERIAL</p>
              <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">Recordings and notes, module by module</h3>
              <ul className="mt-6 space-y-2.5 text-sm">
                {[
                  { icon: PlayCircle, t: "Load calculation walkthrough" },
                  { icon: FileText, t: "Panel schedule template" },
                  { icon: PlayCircle, t: "Revit MEP: cable trays" },
                ].map(({ icon: Icon, t }) => (
                  <li key={t} className="flex items-center gap-3 rounded-xl bg-white/[0.04] px-3.5 py-2.5 text-white/80">
                    <Icon size={16} className="text-[#38d6ff]" />
                    {t}
                  </li>
                ))}
              </ul>
            </Spotlight>
          </div>

          {/* Fees */}
          <div data-reveal className="lg:col-span-2">
            <Spotlight tilt={3} className="course-card flex h-full flex-col p-7" style={{ "--accent": "#b89bff" } as React.CSSProperties}>
              <p className="mono text-[11px] tracking-[0.2em] text-white/60">FEES</p>
              <h3 className="mt-3 text-xl font-bold tracking-[-0.02em]">Every receipt and your balance, always visible</h3>
              <div className="mt-auto pt-6">
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-2/3 rounded-full" style={{ background: "linear-gradient(90deg, #b89bff, #ff5c93)" }} />
                </div>
                <div className="mono mt-3 flex justify-between text-[11px] text-white/50">
                  <span>PAID</span>
                  <span>BALANCE</span>
                </div>
              </div>
            </Spotlight>
          </div>

          {/* Certificate */}
          <div data-reveal className="lg:col-span-2">
            <Spotlight tilt={5} className="course-card h-full p-7" style={{ "--accent": "#ff7a59" } as React.CSSProperties}>
              <p className="mono text-[11px] tracking-[0.2em] text-white/60">CERTIFICATE</p>
              <div className="shine relative mt-5 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-white to-[#ffe9e2] p-5 text-[#1b1113]">
                <div className="flex items-center justify-between">
                  <Award size={22} className="text-[#d32118]" />
                  <span className="mono flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                    <CheckCircle2 size={12} /> VERIFIED
                  </span>
                </div>
                <p className="mono mt-4 text-[9px] tracking-[0.3em] text-[#b81c15]">CERTIFICATE OF COMPLETION</p>
                <p className="mt-1 font-display text-lg font-bold">Your Name</p>
                <p className="text-xs text-black/55">Electrical MEP Design</p>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/55">Download it from your account. Anyone can verify it online with its number.</p>
            </Spotlight>
          </div>
        </div>
      </div>
    </section>
  );
}
