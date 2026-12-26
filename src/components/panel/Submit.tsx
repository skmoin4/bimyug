"use client";

import { useFormStatus } from "react-dom";

export function Submit({
  children,
  className = "btn btn-primary",
  confirm,
}: {
  children: React.ReactNode;
  className?: string;
  /** When set, asks the user to confirm before the form submits. */
  confirm?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}
