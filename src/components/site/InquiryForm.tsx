"use client";

import { useActionState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { submitInquiry } from "@/app/actions/inquiry";

type Props = {
  courses: { id: number; title: string }[];
  defaultCourseId?: number;
  title?: string;
};

/** The inquiry form, on a dark card ringed with moving brand light. */
export function InquiryForm({ courses, defaultCourseId, title = "Request a call back" }: Props) {
  const [state, action, pending] = useActionState(submitInquiry, undefined);

  if (state?.ok) {
    return (
      <div className="lit p-8 sm:p-10" role="status">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-[#4ade80] text-[#05060a] shadow-[0_0_40px_rgba(74,222,128,.6)]">
          <Check size={26} strokeWidth={3} />
        </span>
        <p className="display mt-6 text-3xl">Inquiry received</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{state.message}</p>
      </div>
    );
  }

  const err = state?.errors ?? {};
  const bad = "mt-1.5 text-xs font-medium text-[#ff8f85]";

  return (
    <form action={action} className="lit p-6 sm:p-9" noValidate>
      <div className="flex items-center justify-between gap-4">
        <p className="tag flex items-center gap-2 !text-[#4ade80]">
          <i className="live-dot h-2 w-2 rounded-full bg-[#4ade80] shadow-[0_0_10px_#4ade80]" /> Reply by phone
        </p>
        <p className="tag">* required</p>
      </div>
      <p className="display mt-5 text-3xl sm:text-[2.1rem]">{title}</p>
      <p className="mt-2 text-sm text-[var(--muted)]">A counsellor calls you back with the syllabus, batch timings and fee.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="inq-name">
            Full name *
          </label>
          <input id="inq-name" name="name" className="field" autoComplete="name" required />
          {err.name && <p className={bad}>{err.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="inq-phone">
            Phone *
          </label>
          <input id="inq-phone" name="phone" type="tel" className="field" autoComplete="tel" required />
          {err.phone && <p className={bad}>{err.phone}</p>}
        </div>
        <div>
          <label className="label" htmlFor="inq-email">
            Email
          </label>
          <input id="inq-email" name="email" type="email" className="field" autoComplete="email" />
          {err.email && <p className={bad}>{err.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="inq-city">
            City
          </label>
          <input id="inq-city" name="city" className="field" autoComplete="address-level2" />
        </div>
        <div>
          <label className="label" htmlFor="inq-course">
            Course
          </label>
          <select id="inq-course" name="courseId" className="field" defaultValue={defaultCourseId ?? ""}>
            <option value="">Not sure yet</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="inq-message">
            Message
          </label>
          <textarea id="inq-message" name="message" rows={3} className="field" />
        </div>
        {/* Honeypot field, hidden from people */}
        <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      </div>

      {state && !state.ok && <p className="mt-4 text-sm font-medium text-[#ff8f85]">{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-solid mt-6 w-full">
        {pending ? "Sending…" : "Send inquiry"} <ArrowRight size={16} />
      </button>
    </form>
  );
}
