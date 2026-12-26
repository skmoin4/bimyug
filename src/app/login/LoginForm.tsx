"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="field"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type={show ? "text" : "password"}
          className="field"
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
        <label className="mt-2 flex items-center gap-2 text-xs text-ink-500">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="accent-[#d32118]" />
          Show password
        </label>
      </div>
      {state?.message && (
        <p className="text-sm text-brand-600">
          {state.message} Passwords are case-sensitive, so check capital letters and Caps Lock.
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full py-2.5">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
