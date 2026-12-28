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
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ${hidden && !open ? "-translate-y-[130%]" : ""}`}
    >
      <div
        className={`mx-auto max-w-7xl border transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ${open ? "rounded-[1.75rem]" : "rounded-full"} ${
          solid ? "border-white/12 bg-[#0b0d15]/75 shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)] backdrop-blur-xl" : "border-transparent bg-transparent"
        }`}
      >
      <div className="flex h-[4.25rem] items-center justify-between gap-6 pl-5 pr-3">
        <Link href="/" className="shrink-0" aria-label="BIMyug home">
          <Image src="/bimyug-logo-dark.png" alt="BIMyug" width={1200} height={440} priority className="h-10 w-auto" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const active = item.href !== "/#journey" && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  active ? "bg-white/12 text-white" : "text-white/65 hover:bg-white/8 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link href="/login" className="text-sm font-bold text-white/65 hover:text-white">
            Login
          </Link>
          <Link href="/contact" className="btn-solid !px-5 !py-2.5 !text-sm">
            Enquire <ArrowUpRight size={15} />
          </Link>
        </div>

        <button
          type="button"
          className="mr-1 p-2 md:hidden"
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
    </div>
    </header>
  );
}
