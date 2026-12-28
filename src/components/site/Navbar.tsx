"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { nav } from "@/lib/site";

export function Navbar() {
  const [open, setOpen] = useState(false);
  // Starts solid so the bar is never see-through over page content before the first scroll sync.
  const [scrolled, setScrolled] = useState(true);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      // Hide while scrolling down, return on the way up.
      setHidden(y > 400 && y > last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    // Pages can load already scrolled (refresh, back button), so sync once after mount.
    const raf = requestAnimationFrame(onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const home = pathname === "/";
  const solid = scrolled || open || !home;

  return (
    <header
      className={`ink fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,border-color] duration-500 ${
        hidden && !open ? "-translate-y-full" : ""
      } ${solid ? "border-[var(--rule)] !bg-[#100f0e]" : "border-transparent !bg-transparent"}`}
    >
      <div className="mx-auto flex h-[4.25rem] max-w-7xl items-center justify-between gap-6 px-5">
        <Link href="/" className="shrink-0" aria-label="BIMyug home">
          <Image src="/bimyug-logo-dark.png" alt="BIMyug" width={1200} height={440} priority className="h-10 w-auto" />
        </Link>

        <nav className="hidden h-full items-stretch md:flex">
          {nav.map((item, i) => {
            const active = item.href !== "/#journey" && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mono relative flex items-center gap-2 px-4 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                  active ? "text-[var(--fg)]" : "text-[var(--muted)] hover:text-[var(--fg)]"
                }`}
              >
                <span className="text-[var(--faint)]">0{i + 1}</span>
                {item.label}
                {active && <span className="absolute inset-x-4 bottom-0 h-0.5 bg-[var(--accent)]" />}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 md:flex">
          <Link href="/login" className="mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--fg)]">
            Login
          </Link>
          <Link href="/contact" className="btn-solid !px-4 !py-2.5">
            Enquire <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 p-2 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--rule)] px-5 pb-6 md:hidden">
          <nav className="flex flex-col">
            {nav.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 border-b border-[var(--rule)] py-4"
              >
                <span className="mono text-[11px] text-[var(--faint)]">0{i + 1}</span>
                <span className="display text-3xl">{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link href="/login" className="btn-outline" onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link href="/contact" className="btn-solid" onClick={() => setOpen(false)}>
              Enquire
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
