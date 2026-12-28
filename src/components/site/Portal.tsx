"use client";

import { useState } from "react";

const notes = [
  { title: "Today's class", body: "Your timetable, with the join link live when class starts and the recording afterwards." },
  { title: "Attendance", body: "Marked for every class, so you always know where you stand." },
  { title: "Tests", body: "Timed tests per module. The score is on screen the moment you submit." },
  { title: "Fees", body: "Instalments, due dates and a printable receipt for every payment." },
  { title: "Certificate", body: "Issued in your account when you finish. Anyone can verify it by its number." },
];

const scores = [62, 78, 55, 90, 84];

/**
 * An annotated drawing of the student account. The screen content is a sample that
 * shows what each part does; the numbers are examples, not institute statistics.
 */
export function Portal() {
  const [on, setOn] = useState(0);

  const block = (i: number, extra = "") =>
    `relative border bg-[#fbf9f4] p-4 transition-colors duration-300 ${on === i ? "border-[var(--accent)]" : "border-[rgba(20,18,15,0.16)]"} ${extra}`;
  const tagAt = (i: number) => (
    <span className={`keynote absolute -left-3 -top-3 ${on === i ? "on" : ""}`} aria-hidden="true">
      {i + 1}
    </span>
  );
  const hover = (i: number) => ({ onPointerEnter: () => setOn(i) });

  return (
    <section className="paper-2 relative overflow-hidden py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <div className="sheet">
          <span>
            <b>S-401</b>&nbsp;&nbsp;Student account
          </span>
          <span className="hidden sm:inline">Keynotes 1 to 5</span>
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

          {/* The drawing */}
          <div data-reveal aria-hidden="true">
            <div className="frame bg-[var(--paper)] p-3 text-[#14120f] sm:p-5">
              <div className="mono flex items-center justify-between bg-[#14120f] px-4 py-2.5 text-[10px] uppercase tracking-[0.14em] text-[#f3efe7]">
                <span>BIMyug / Student</span>
                <span className="hidden sm:inline">Batch: Electrical MEP · Evening</span>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-6">
                <div className={block(0, "sm:col-span-6")} {...hover(0)}>
                  {tagAt(0)}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.14em] text-[#c41d14]">
                        <i className="live-dot h-2 w-2 bg-[#d32118]" /> Live now
                      </p>
                      <p className="mt-1.5 text-base font-semibold">Lighting design in DIALux</p>
                      <p className="mono mt-0.5 text-[11px] text-[#736c60]">Today · 7:00 PM · Module 3</p>
                    </div>
                    <span className="mono bg-[#d32118] px-5 py-2.5 text-[11px] uppercase tracking-[0.14em] text-white">Join class</span>
                  </div>
                </div>

                <div className={block(1, "sm:col-span-3")} {...hover(1)}>
                  {tagAt(1)}
                  <p className="mono text-[10px] uppercase tracking-[0.14em] text-[#736c60]">Attendance</p>
                  <p className="display mt-2 text-4xl">
                    22<span className="text-[#736c60]"> / 24</span>
                  </p>
                  <div className="mt-3 grid grid-cols-12 gap-1">
                    {Array.from({ length: 24 }, (_, k) => (
                      <i key={k} className={`aspect-square ${k === 7 || k === 15 ? "border border-[#14120f]/40" : "bg-[#14120f]"}`} />
                    ))}
                  </div>
                </div>

                <div className={block(2, "sm:col-span-3")} {...hover(2)}>
                  {tagAt(2)}
                  <p className="mono text-[10px] uppercase tracking-[0.14em] text-[#736c60]">Test scores, %</p>
                  <div className="mt-3 flex h-[6.2rem] items-end gap-2">
                    {scores.map((v, k) => (
                      <div key={k} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                        <span className="mono text-[10px]">{v}</span>
                        <span className={`w-full ${k === scores.length - 1 ? "bg-[#d32118]" : "bg-[#14120f]"}`} style={{ height: `${v * 0.62}%` }} />
                        <span className="mono text-[9px] text-[#736c60]">M{k + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={block(3, "sm:col-span-3")} {...hover(3)}>
                  {tagAt(3)}
                  <p className="mono text-[10px] uppercase tracking-[0.14em] text-[#736c60]">Fees</p>
                  <div className="mt-3 flex h-3 border border-[#14120f]">
                    <span className="w-2/3 bg-[#14120f]" />
                  </div>
                  <div className="mono mt-2 flex justify-between text-[10px] uppercase tracking-[0.1em]">
                    <span>2 of 3 paid</span>
                    <span className="text-[#736c60]">Next due 05 Mar</span>
                  </div>
                  <p className="mono mt-3 border-t border-dashed border-[#14120f]/30 pt-2 text-[10px] uppercase tracking-[0.1em] text-[#736c60]">Receipt ready to print</p>
                </div>

                <div className={block(4, "sm:col-span-3")} {...hover(4)}>
                  {tagAt(4)}
                  <p className="mono text-[10px] uppercase tracking-[0.14em] text-[#736c60]">Certificate</p>
                  <div className="mt-3 border border-[#14120f] p-3">
                    <p className="mono text-[8px] uppercase tracking-[0.2em] text-[#c41d14]">Certificate of completion</p>
                    <p className="display mt-1 text-xl">Your name</p>
                    <p className="mono mt-2 flex justify-between text-[9px] uppercase tracking-[0.1em] text-[#736c60]">
                      <span>No. BY-0000</span>
                      <span>Verified</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <p className="tag mt-4">Sample screen. Names and figures are examples.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
