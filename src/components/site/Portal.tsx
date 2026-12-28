"use client";

import { useState } from "react";
import { Tilt } from "./Interactive";

const notes = [
  { title: "Today's class", body: "Your timetable, with the join link live when class starts and the recording afterwards." },
  { title: "Attendance", body: "Marked for every class, so you always know where you stand." },
  { title: "Tests", body: "Timed tests per module. The score is on screen the moment you submit." },
  { title: "Fees", body: "Instalments, due dates and a printable receipt for every payment." },
  { title: "Certificate", body: "Issued in your account when you finish. Anyone can verify it by its number." },
];

const scores = [62, 78, 55, 90, 84];

/**
 * An annotated sample of the student account. The screen content is a sample that
 * shows what each part does; the numbers are examples, not institute statistics.
 */
export function Portal() {
  const [on, setOn] = useState(0);

  const block = (i: number, extra = "") =>
    `relative rounded-2xl border bg-white/[0.04] p-4 transition-all duration-300 ${
      on === i ? "border-[#ff7a3d] shadow-[0_0_40px_-8px_rgba(255,106,61,.7)] bg-white/[0.07]" : "border-white/10"
    } ${extra}`;
  const tagAt = (i: number) => (
    <span className={`keynote absolute -left-2.5 -top-2.5 ${on === i ? "on" : ""}`} aria-hidden="true">
      {i + 1}
    </span>
  );
  const hover = (i: number) => ({ onPointerEnter: () => setOn(i) });

  return (
    <section className="paper-2 relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <div className="sheet">
          <span>
            <b>Student account</b>
          </span>
          <span className="hidden sm:inline">Hover a number</span>
        </div>

        <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-[0.85fr_1.3fr]">
          <div>
            <h2 data-split className="d2">
              One login runs your <span className="accent">whole course.</span>
            </h2>
            <ol className="mt-10">
              {notes.map((n, i) => (
                <li key={n.title}>
                  <button
                    type="button"
                    onPointerEnter={() => setOn(i)}
                    onFocus={() => setOn(i)}
                    onClick={() => setOn(i)}
                    aria-pressed={on === i}
                    className="flex w-full items-start gap-4 border-t border-[var(--rule)] py-4 text-left"
                  >
                    <span className={`keynote mt-0.5 ${on === i ? "on" : ""}`}>{i + 1}</span>
                    <span>
                      <span className="display block text-xl">{n.title}</span>
                      <span className={`grid text-sm leading-relaxed text-[var(--muted)] transition-[grid-template-rows,opacity] duration-300 ${on === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                        <span className="overflow-hidden">
                          <span className="block pt-1.5">{n.body}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* The sample screen */}
          <div data-reveal aria-hidden="true">
            <Tilt max={4}>
              <div className="glass !rounded-[1.75rem] p-3 shadow-[0_60px_120px_-40px_rgba(255,75,47,.45)] sm:p-5">
                <div className="mono flex items-center justify-between rounded-xl bg-black/40 px-4 py-3 text-[10px] uppercase tracking-[0.14em] text-white/70">
                  <span className="flex items-center gap-2">
                    <i className="h-2.5 w-2.5 rounded-full bg-[#ff5a4a]" />
                    <i className="h-2.5 w-2.5 rounded-full bg-[#ffc247]" />
                    <i className="mr-2 h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
                    BIMyug / Student
                  </span>
                  <span className="hidden sm:inline">Batch: Electrical MEP · Evening</span>
                </div>

                <div className="mt-5 grid gap-5 sm:grid-cols-6">
                  <div className={block(0, "sm:col-span-6")} {...hover(0)}>
                    {tagAt(0)}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#ff7a6a]">
                          <i className="live-dot h-2 w-2 rounded-full bg-[#ff4b3a] shadow-[0_0_10px_#ff4b3a]" /> Live now
                        </p>
                        <p className="mt-1.5 text-base font-bold text-white">Lighting design in DIALux</p>
                        <p className="mono mt-0.5 text-[11px] text-white/45">Today · 7:00 PM · Module 3</p>
                      </div>
                      <span className="rounded-full bg-[image:var(--grad)] px-5 py-2.5 text-xs font-bold text-white shadow-[0_8px_30px_-6px_rgba(255,75,47,.8)]">Join class</span>
                    </div>
                  </div>

                  <div className={block(1, "sm:col-span-3")} {...hover(1)}>
                    {tagAt(1)}
                    <p className="mono text-[10px] uppercase tracking-[0.14em] text-white/45">Attendance</p>
                    <p className="display mt-2 text-4xl text-white">
                      22<span className="text-white/35"> / 24</span>
                    </p>
                    <div className="mt-3 grid grid-cols-12 gap-1">
                      {Array.from({ length: 24 }, (_, k) => (
                        <i key={k} className={`aspect-square rounded-[3px] ${k === 7 || k === 15 ? "border border-white/25" : "bg-[#4ade80]"}`} />
                      ))}
                    </div>
                  </div>

                  <div className={block(2, "sm:col-span-3")} {...hover(2)}>
                    {tagAt(2)}
                    <p className="mono text-[10px] uppercase tracking-[0.14em] text-white/45">Test scores, %</p>
                    <div className="mt-3 flex h-[6.2rem] items-end gap-2">
                      {scores.map((v, k) => (
                        <div key={k} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                          <span className="mono text-[10px] text-white/80">{v}</span>
                          <span className={`w-full rounded-t-md ${k === scores.length - 1 ? "bg-[#ffc247]" : "bg-[#38d6ff]"}`} style={{ height: `${v * 0.62}%` }} />
                          <span className="mono text-[9px] text-white/40">M{k + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={block(3, "sm:col-span-3")} {...hover(3)}>
                    {tagAt(3)}
                    <p className="mono text-[10px] uppercase tracking-[0.14em] text-white/45">Fees</p>
                    <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-white/10">
                      <span className="w-2/3 rounded-full bg-[image:var(--grad)]" />
                    </div>
                    <div className="mono mt-2.5 flex justify-between text-[10px] uppercase tracking-[0.1em] text-white/80">
                      <span>2 of 3 paid</span>
                      <span className="text-white/45">Next due 05 Mar</span>
                    </div>
                    <p className="mono mt-3 border-t border-dashed border-white/15 pt-2 text-[10px] uppercase tracking-[0.1em] text-white/45">Receipt ready to print</p>
                  </div>

                  <div className={block(4, "sm:col-span-3")} {...hover(4)}>
                    {tagAt(4)}
                    <p className="mono text-[10px] uppercase tracking-[0.14em] text-white/45">Certificate</p>
                    <div className="mt-3 rounded-xl border border-[#ffc247]/50 bg-[#ffc247]/[0.06] p-3">
                      <p className="mono text-[8px] uppercase tracking-[0.2em] text-[#ffc247]">Certificate of completion</p>
                      <p className="display mt-1 text-xl text-white">Your name</p>
                      <p className="mono mt-2 flex justify-between text-[9px] uppercase tracking-[0.1em] text-white/45">
                        <span>No. BY-0000</span>
                        <span className="text-[#4ade80]">Verified</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Tilt>
            <p className="tag mt-4">Sample screen. Names and figures are examples.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
