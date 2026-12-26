"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { submitInquiry } from "@/app/actions/inquiry";

type Props = {
  courses: { id: number; title: string }[];
  defaultCourseId?: number;
  title?: string;
};

export function InquiryForm({ courses, defaultCourseId, title = "Request a call back" }: Props) {
  const [state, action, pending] = useActionState(submitInquiry, undefined);

  if (state?.ok) {
    return (
      <div className="glass rounded-[1.8rem] p-10 text-center">
        <CheckCircle2 className="mx-auto text-emerald-400" size={44} />
        <p className="mt-4 font-display text-2xl font-bold">Inquiry received</p>
        <p className="mt-2 text-sm text-white/60">{state.message}</p>
      </div>
    );
  }

  const err = state?.errors ?? {};

  return (
    <form action={action} className="glass rounded-[1.8rem] p-6 shadow-2xl shadow-black/40 sm:p-8" noValidate>
      <p className="font-display text-2xl font-bold tracking-[-0.02em]">{title}</p>
      <p className="mt-1.5 text-sm text-white/55">Share your details and a counsellor will get in touch.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="inq-name">
            Full name *
          </label>
          <input id="inq-name" name="name" className="field" autoComplete="name" required />
          {err.name && <p className="mt-1 text-xs text-[#ff8a7a]">{err.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="inq-phone">
            Phone *
          </label>
          <input id="inq-phone" name="phone" type="tel" className="field" autoComplete="tel" required />
          {err.phone && <p className="mt-1 text-xs text-[#ff8a7a]">{err.phone}</p>}
        </div>
        <div>
          <label className="label" htmlFor="inq-email">
            Email
          </label>
          <input id="inq-email" name="email" type="email" className="field" autoComplete="email" />
          {err.email && <p className="mt-1 text-xs text-[#ff8a7a]">{err.email}</p>}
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

      {state && !state.ok && <p className="mt-4 text-sm text-[#ff8a7a]">{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-ember mt-6 w-full">
        {pending ? "Sending…" : "Submit Inquiry"}
      </button>
    </form>
  );
}
