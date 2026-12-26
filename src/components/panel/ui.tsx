import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

export function PageTitle({
  title,
  subtitle,
  back,
  children,
}: {
  title: string;
  subtitle?: string;
  back?: { href: string; label: string };
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="text-xs font-semibold text-[var(--p-accent)] hover:underline">
            ← {back.label}
          </Link>
        )}
        <h1 className="mt-1 break-words text-[1.9rem] font-bold leading-tight tracking-[-0.02em]">{title}</h1>
        {subtitle && <p className="mt-1.5 text-sm text-[var(--p-muted)]">{subtitle}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Banner for the ?ok= / ?error= message set by a server action. */
export function Flash({ params }: { params: { ok?: string | string[]; error?: string | string[] } }) {
  const ok = typeof params.ok === "string" ? params.ok : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  if (!ok && !error) return null;
  return (
    <p
      role="status"
      className={`mb-5 rounded-2xl border px-5 py-3.5 text-sm font-medium ${
        error ? "border-[#f6c5c1] bg-[#fdeceb] text-[#931a15]" : "border-green-200 bg-green-50 text-green-800"
      }`}
    >
      {error ?? ok}
    </p>
  );
}

export function Stat({
  icon: Icon,
  label,
  value,
  hint,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
}) {
  const body = (
    <div className="card group flex h-full items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <span className="bubble h-12 w-12">
        <Icon size={22} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-medium text-[var(--p-muted)]">{label}</span>
        <span className="block truncate font-display text-[1.65rem] font-bold leading-tight tracking-[-0.02em]">{value}</span>
        {hint && <span className="block text-xs text-[var(--p-accent)]">{hint}</span>}
      </span>
      {href && <ChevronRight size={18} className="shrink-0 text-[#c3cad6] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--p-accent)]" />}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

/** Large headline tile, e.g. "Content · 4 items" or "Live Class · Go Live". */
export function BigTile({
  icon: Icon,
  label,
  value,
  href,
  live,
}: {
  icon: LucideIcon;
  label: string;
  value: React.ReactNode;
  href: string;
  live?: boolean;
}) {
  return (
    <Link href={href} className="card group flex items-center gap-5 p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <span className="bubble relative h-14 w-14">
        <Icon size={24} />
        {live && <span className="live-dot absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-[#ff3d2e]" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{label}</span>
        <span className="block font-display text-2xl font-bold tracking-[-0.02em] text-[var(--p-accent)]">{value}</span>
      </span>
      <ChevronRight size={22} className="shrink-0 text-[var(--p-accent)] transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

/** Right-rail quick action, e.g. "Add Students · 11 Students". */
export function ActionTile({
  icon: Icon,
  title,
  hint,
  href,
  badge,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
  href: string;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-[var(--p-line)] bg-white p-4 transition-all hover:border-[#f3b6b1] hover:shadow-md"
    >
      <span className="bubble h-11 w-11">
        <Icon size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold">{title}</span>
        <span className="block text-xs text-[var(--p-accent)]">{hint}</span>
      </span>
      {!!badge && <span className="rounded-full bg-[var(--p-accent)] px-2 py-0.5 text-[11px] font-semibold text-white">{badge}</span>}
      <ChevronRight size={16} className="text-[#c3cad6] transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Label/value pair with a dashed rule under it. */
export function Detail({ label, action, children }: { label: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="dash-row py-5">
      <dt className="flex items-center gap-3 text-[15px] font-semibold">
        {label}
        {action}
      </dt>
      <dd className="mt-1.5 break-words text-sm text-[var(--p-muted)]">{children}</dd>
    </div>
  );
}

const tones: Record<string, string> = {
  NEW: "bg-blue-50 text-blue-700",
  CONTACTED: "bg-amber-50 text-amber-700",
  FOLLOW_UP: "bg-purple-50 text-purple-700",
  CONVERTED: "bg-green-50 text-green-700",
  LOST: "bg-zinc-100 text-zinc-600",
  UPCOMING: "bg-blue-50 text-blue-700",
  ONGOING: "bg-green-50 text-green-700",
  COMPLETED: "bg-zinc-100 text-zinc-700",
  ACTIVE: "bg-green-50 text-green-700",
  DROPPED: "bg-[#fdeceb] text-[#931a15]",
  PRESENT: "bg-green-50 text-green-700",
  ABSENT: "bg-[#fdeceb] text-[#931a15]",
  LATE: "bg-amber-50 text-amber-700",
  LIVE: "bg-[#fdeceb] text-[#931a15]",
  OFFLINE: "bg-zinc-100 text-zinc-700",
  PENDING: "bg-amber-50 text-amber-700",
  APPROVED: "bg-green-50 text-green-700",
  REJECTED: "bg-zinc-100 text-zinc-600",
  ADMIN: "bg-[#fdeceb] text-[#931a15]",
  STAFF: "bg-blue-50 text-blue-700",
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[value] ?? "bg-zinc-100 text-zinc-700"}`}
    >
      {label ?? value.replace(/_/g, " ")}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-[#d6dce6] bg-[#fafbfd] px-4 py-9 text-center text-sm text-[var(--p-muted)]">
      {children}
    </p>
  );
}

export function Section({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`card p-5 sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && <h2 className="text-[1.05rem] font-semibold tracking-[-0.01em]">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/** Scrollable table wrapper so wide tables never break the page on phones. */
export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="text-[11px] uppercase tracking-wider text-[var(--p-muted)]">
            {head.map((h, i) => (
              <th key={h || i} className="bg-[#f6f8fb] px-3 py-3 font-semibold first:rounded-l-xl last:rounded-r-xl">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_td]:border-b [&_td]:border-[#eef1f6] [&_td]:px-3 [&_td]:py-3.5 [&_tr:hover]:bg-[#fafbfd] [&_tr:last-child_td]:border-0">
          {children}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Single-series bar chart. One measure, so one hue; values are labelled directly
 * and each bar has a hover/focus tooltip. The same data is exposed as a list for screen readers.
 */
export function Bars({
  data,
  format = (n: number) => String(n),
  height = 180,
}: {
  data: { label: string; value: number }[];
  format?: (n: number) => string;
  height?: number;
}) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="flex items-end gap-2 border-b border-[#e6eaf1]" style={{ height }} aria-hidden="true">
        {data.map((d) => (
          <div key={d.label} className="bar-col flex h-full flex-1 flex-col items-center justify-end outline-none" tabIndex={0}>
            <span className="tip">
              {d.label}: {format(d.value)}
            </span>
            <span className="mb-1 text-[11px] font-semibold text-[#475069]">{d.value > 0 ? format(d.value) : ""}</span>
            <span
              className="w-full max-w-12 rounded-t bg-[#d32118] transition-opacity hover:opacity-80"
              style={{ height: `${Math.max(d.value > 0 ? 2 : 0, (d.value / max) * 78)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2" aria-hidden="true">
        {data.map((d) => (
          <span key={d.label} className="flex-1 truncate text-center text-[11px] text-[var(--p-muted)]">
            {d.label}
          </span>
        ))}
      </div>
      <ul className="sr-only">
        {data.map((d) => (
          <li key={d.label}>
            {d.label}: {format(d.value)}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars for ranked categories with long labels. */
export function HBars({ data, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.label} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm" title={`${d.label}: ${format(d.value)}`}>
          <span className="truncate text-[#475069]">{d.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-[#eef1f6]">
            <span className="block h-full rounded-full bg-[#d32118]" style={{ width: `${(d.value / max) * 100}%` }} />
          </span>
          <span className="w-16 text-right font-semibold tabular-nums">{format(d.value)}</span>
        </li>
      ))}
    </ul>
  );
}
