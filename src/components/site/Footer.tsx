import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";
import { BackToTop, FooterCity } from "./FooterCity";

const words = ["Model it", "Coordinate it", "Detail it", "Build it"];

/** Closes every page: a moving line, the links, then the skyline with the wordmark behind it. */
export function Footer({ courses }: { courses: { slug: string; title: string }[] }) {
  const institute = [
    { href: "/about", label: "About" },
    { href: "/courses", label: "All courses" },
    { href: "/#journey", label: "How it works" },
    { href: "/contact", label: "Contact" },
    { href: "/login", label: "Student login" },
  ];

  const reach = [
    { icon: Phone, label: "Call", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}`, color: "#4ade80" },
    { icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}`, color: "#38d6ff" },
    { icon: MapPin, label: "Visit", value: site.address, href: "/contact", color: "#ffc247" },
  ];

  const link = "group inline-flex items-center gap-1.5 text-[var(--muted)] transition-colors hover:text-white";
  const arrow = "opacity-0 -translate-x-1 transition-all group-hover:translate-x-0 group-hover:opacity-100 text-[#ff8a5c]";

  return (
    <footer className="ink relative overflow-hidden border-t border-[var(--rule)]">
      <div className="glow -left-40 top-10 h-[34rem] w-[34rem]" style={{ "--glow": "#ff3b2f" } as React.CSSProperties} />
      <div className="glow -right-52 top-64 h-[30rem] w-[30rem]" style={{ "--glow": "#38d6ff", opacity: 0.1 } as React.CSSProperties} />

      {/* Moving line */}
      <div className="relative overflow-hidden border-b border-[var(--rule)] py-8" aria-hidden="true">
        <div className="marquee">
          {[...words, ...words, ...words, ...words].map((w, i) => (
            <span key={i} className={`display flex items-center gap-10 pr-10 text-[clamp(2.6rem,6vw,5.5rem)] ${i % 2 ? "outline-text" : ""}`}>
              {w}
              <i className="h-3 w-3 rounded-full bg-[#ff5a36] shadow-[0_0_18px_#ff5a36]" />
            </span>
          ))}
        </div>
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-x-10 gap-y-12 px-5 pb-6 pt-16 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.8fr_1.25fr]">
        <div>
          <Image src="/bimyug-logo-dark.png" alt="BIMyug" width={1200} height={440} className="h-14 w-auto" />
          <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-[var(--muted)]">
            {site.tagline}. BIM and MEP design training taught on one building project, from the first model to coordinated
            drawings.
          </p>
          <Link href="/contact" className="btn-solid mt-7">
            Start with an inquiry <ArrowUpRight size={16} />
          </Link>
        </div>

        <div>
          <p className="tag">Courses</p>
          <ul className="mt-5 space-y-3 text-[15px]">
            {courses.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/courses/${c.slug}`} className={link}>
                  {c.title} <ArrowUpRight size={13} className={arrow} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="tag">Institute</p>
          <ul className="mt-5 space-y-3 text-[15px]">
            {institute.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>
                  {item.label} <ArrowUpRight size={13} className={arrow} />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="tag">Reach us</p>
          <ul className="mt-5 space-y-3">
            {reach.map(({ icon: Icon, label, value, href, color }) => (
              <li key={label}>
                <a
                  href={href}
                  style={{ "--c": color } as React.CSSProperties}
                  className="glass group flex items-center gap-4 !rounded-2xl p-3.5 transition-colors hover:!border-[color-mix(in_srgb,var(--c)_60%,transparent)]"
                >
                  <span
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl transition-transform group-hover:scale-110"
                    style={{ background: "color-mix(in srgb, var(--c) 16%, transparent)", color: "var(--c)" }}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="tag block">{label}</span>
                    <span className="mt-0.5 block truncate text-[15px] font-bold text-white">{value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <FooterCity />

      <div className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 pb-8 text-[13px] text-[var(--faint)]">
        <span>
          © {new Date().getFullYear()} {site.name} · {site.legacy}
        </span>
        <BackToTop />
      </div>
    </footer>
  );
}
