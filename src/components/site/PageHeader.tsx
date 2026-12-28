/** Title area of an inner page, set out like the head of a drawing sheet. */
export function PageHeader({
  sheet,
  eyebrow,
  title,
  body,
  aside,
  children,
}: {
  sheet: string;
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="paper relative overflow-hidden pb-14 pt-[7.5rem] lg:pb-20 lg:pt-36">
      <div className="drafting pointer-events-none absolute inset-0" style={{ maskImage: "linear-gradient(90deg, transparent 35%, #000)" }} />
      <div className="relative mx-auto max-w-7xl px-5">
        <div className="sheet">
          <span>
            <b>{sheet}</b>&nbsp;&nbsp;{eyebrow}
          </span>
          <span className="hidden sm:inline">BIMyug · Drawing set</span>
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
