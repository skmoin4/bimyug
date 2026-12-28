/** Title area of an inner page. */
export function PageHeader({
  eyebrow,
  title,
  body,
  aside,
  children,
}: {
  /** Kept for callers; no longer shown. */
  sheet?: string;
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="ink relative overflow-hidden pb-14 pt-36 lg:pb-20 lg:pt-44">
      <div className="glow -left-40 -top-40 h-[40rem] w-[40rem]" style={{ "--glow": "#ff3b2f", opacity: 0.22 } as React.CSSProperties} />
      <div className="glow -right-40 top-10 h-[30rem] w-[30rem]" style={{ "--glow": "#38d6ff", opacity: 0.1 } as React.CSSProperties} />
      <div className="drafting pointer-events-none absolute inset-0" style={{ maskImage: "linear-gradient(90deg, transparent 35%, #000)" }} />
      <div className="relative mx-auto max-w-7xl px-5">
        <div className="sheet">
          <span>
            <b>{eyebrow}</b>
          </span>
          
        </div>
        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <h1 data-split className="d1 max-w-4xl">
              {title}
            </h1>
            {body && <p className="mt-7 max-w-xl text-base leading-relaxed text-[var(--muted)] lg:text-lg">{body}</p>}
            {children}
          </div>
          {aside && (
            <div data-draw className="redraw hidden lg:block">
              {aside}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
