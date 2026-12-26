"use client";

import { useEffect, useRef, useState } from "react";
import { Timer } from "lucide-react";

/**
 * Countdown for a running test. When it reaches zero it submits the surrounding
 * form, so whatever the student has marked is sent before the server deadline.
 */
export function TestTimer({ deadline }: { deadline: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const fired = useRef(false);
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => {
      const seconds = Math.max(0, Math.round((deadline - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0 && !fired.current) {
        fired.current = true;
        ref.current?.closest("form")?.requestSubmit();
      }
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const mm = left === null ? "--" : String(Math.floor(left / 60)).padStart(2, "0");
  const ss = left === null ? "--" : String(left % 60).padStart(2, "0");
  const urgent = left !== null && left <= 60;

  return (
    <div
      ref={ref}
      role="timer"
      aria-label="Time remaining"
      className={`sticky top-20 z-20 flex items-center justify-between gap-3 rounded-2xl px-5 py-3.5 shadow-lg ${
        urgent ? "bg-[#d32118] text-white" : "bg-[#141a26] text-white"
      }`}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        <Timer size={18} /> Time remaining
      </span>
      <span className="font-mono text-2xl font-bold tabular-nums">
        {mm}:{ss}
      </span>
    </div>
  );
}
