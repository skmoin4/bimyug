"use client";

import { useActionState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { submitInquiry } from "@/app/actions/inquiry";

type Props = {
  courses: { id: number; title: string }[];
  defaultCourseId?: number;
  title?: string;
};

/** The inquiry form. It always sits on its own paper sheet, whatever section it is placed in. */
export function InquiryForm({ courses, defaultCourseId, title = "Request a call back" }: Props) {
  const [state, action, pending] = useActionState(submitInquiry, undefined);

  if (state?.ok) {
    return (
      <div className="paper p-8 sm:p-10" role="status">
        <span className="grid h-11 w-11 place-items-center bg-[#14120f] text-white">
          <Check size={22} />
        </span>
        <p className="display d3 mt-6">Inquiry received</p>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{state.message}</p>
      </div>
    );
  }

  const err = state?.errors ?? {};
  const bad = "mt-1.5 text-xs font-medium text-[#b01a12]";

  return (
    <form action={action} className="paper p-6 sm:p-8" noValidate>
      <div className="sheet">
        <span>
          <b>Form</b>&nbsp;&nbsp;Inquiry
        </span>
        <span>* required</span>
      </div>
      <p className="display d3 mt-6">{title}</p>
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

      {state && !state.ok && <p className="mt-4 text-sm font-medium text-[#b01a12]">{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-solid mt-6 w-full">
        {pending ? "Sending…" : "Send inquiry"} <ArrowRight size={16} />
      </button>
    </form>
  );
}
