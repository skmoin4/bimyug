export function PageHeader({
  eyebrow,
  title,
  body,
  accent = "#ff3d2e",
  aside,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  body?: string;
  accent?: string;
  aside?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/10 pb-16 pt-36 lg:pb-20 lg:pt-44">
      <div className="aurora -right-20 -top-24 h-[26rem] w-[34rem]" style={{ background: accent, opacity: 0.3 }} />
      <div className="aurora -left-32 bottom-[-30%] h-80 w-96" style={{ background: "#ff9a3d", opacity: 0.14, animationDelay: "-5s" }} />
      <div className="fine-grid absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1 data-split className="mt-5 max-w-3xl text-[clamp(2.3rem,6vw,5rem)] font-extrabold leading-[1] tracking-[-0.04em]">
            {title}
          </h1>
          {body && <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/65 lg:text-lg">{body}</p>}
          {children}
        </div>
        {aside && <div className="hidden lg:block">{aside}</div>}
      </div>
    </section>
  );
}
