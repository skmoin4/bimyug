import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/site";

export function Footer({ courses }: { courses: { slug: string; title: string }[] }) {
  const institute = [
    { href: "/about", label: "About Us" },
    { href: "/courses", label: "All Courses" },
    { href: "/#journey", label: "How It Works" },
    { href: "/contact", label: "Contact" },
    { href: "/login", label: "Student Login" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#07060a]">
      <div className="aurora -bottom-40 left-1/4 h-80 w-[40rem]" style={{ background: "#ff2d2d", opacity: 0.22 }} />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-10 pt-20 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Image src="/bimyug-logo-dark.png" alt="BIMyug" width={1200} height={440} className="h-16 w-auto" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/55">
            {site.tagline}. BIM and MEP design training built around real project work.
          </p>
          <Link href="/contact" className="btn-ember mt-7 !px-5 !py-2.5 !text-sm">
            Start with an Inquiry <ArrowUpRight size={16} />
          </Link>
        </div>

        <div>
          <p className="mono text-[11px] uppercase tracking-[0.2em] text-white/40">Courses</p>
          <ul className="mt-5 space-y-3 text-sm">
            {courses.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/courses/${c.slug}`} className="text-white/70 transition-colors hover:text-[var(--ember-3)]">
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mono text-[11px] uppercase tracking-[0.2em] text-white/40">Institute</p>
          <ul className="mt-5 space-y-3 text-sm">
            {institute.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-white/70 transition-colors hover:text-[var(--ember-3)]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="mono text-[11px] uppercase tracking-[0.2em] text-white/40">Reach Us</p>
          <ul className="mt-5 space-y-4 text-sm text-white/70">
            <li className="flex gap-3">
              <Phone size={16} className="mt-0.5 shrink-0 text-[var(--ember-2)]" />
              {site.phone}
            </li>
            <li className="flex gap-3">
              <Mail size={16} className="mt-0.5 shrink-0 text-[var(--ember-2)]" />
              {site.email}
            </li>
            <li className="flex gap-3">
              <MapPin size={16} className="mt-0.5 shrink-0 text-[var(--ember-2)]" />
              {site.address}
            </li>
          </ul>
        </div>
      </div>

      {/* Oversized wordmark */}
      <p
        aria-hidden="true"
        className="ember-text pointer-events-none relative select-none whitespace-nowrap pb-[2vw] text-center font-display text-[19vw] font-extrabold leading-[0.95] tracking-[-0.05em] opacity-25"
      >
        BIMyug
      </p>

      <div className="relative border-t border-white/10">
        <p className="mono mx-auto max-w-7xl px-5 py-5 text-[11px] tracking-[0.08em] text-white/40">
          © {new Date().getFullYear()} {site.name.toUpperCase()} · {site.legacy.toUpperCase()}
        </p>
      </div>
    </footer>
  );
}
