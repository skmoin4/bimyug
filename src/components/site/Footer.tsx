import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

/** Closes the site the way a drawing sheet closes: with its title block. */
export function Footer({ courses }: { courses: { slug: string; title: string }[] }) {
  const institute = [
    { href: "/about", label: "About" },
    { href: "/courses", label: "All courses" },
    { href: "/#journey", label: "How it works" },
    { href: "/contact", label: "Contact" },
    { href: "/login", label: "Student login" },
  ];

  const cell = "border-[var(--rule)] p-6 sm:p-8";

  return (
    <footer className="ink">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-20">
        <p aria-hidden="true" className="display select-none text-[23vw] leading-[0.8] text-[var(--fg)] lg:text-[17.5rem]">
          BIM<span className="accent">yug</span>
        </p>

        <div className="mt-10 grid border border-[var(--rule-strong)] md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div className={`${cell} border-b md:border-b-0 md:border-r`}>
            <Image src="/bimyug-logo-dark.png" alt="BIMyug" width={1200} height={440} className="h-12 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
              BIM and MEP design training, taught on one building project from first model to coordinated drawings.
            </p>
          </div>

          <div className={`${cell} border-b md:border-b-0 md:border-r`}>
            <p className="tag">Courses</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {courses.slice(0, 6).map((c) => (
                <li key={c.slug}>
                  <Link href={`/courses/${c.slug}`} className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={`${cell} border-b md:border-b-0 md:border-r`}>
            <p className="tag">Institute</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {institute.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[var(--muted)] transition-colors hover:text-[var(--accent)]">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={cell}>
            <p className="tag">Reach us</p>
            <dl className="mt-4 space-y-3 text-sm">
              {[
                ["Tel", site.phone],
                ["Mail", site.email],
                ["Addr", site.address],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[3rem_1fr] gap-2">
                  <dt className="mono pt-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--faint)]">{k}</dt>
                  <dd className="text-[var(--fg)]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="tag mt-5 flex flex-wrap justify-between gap-3">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <span>{site.legacy}</span>
        </div>
      </div>
    </footer>
  );
}
