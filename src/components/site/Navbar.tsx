"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { nav } from "@/lib/site";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 sm:px-5 ${hidden && !open ? "-translate-y-[130%]" : ""}`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-6 rounded-full border px-4 py-2.5 transition-all duration-500 sm:px-6 ${
          scrolled || open ? "border-white/10 bg-[#0d0a0c]/85 shadow-2xl shadow-black/40 backdrop-blur-xl" : "border-white/[0.06] bg-[#0d0a0c]/40 backdrop-blur-md"
        }`}
      >
        <Link href="/" className="shrink-0" aria-label="BIMyug home">
          <Image src="/bimyug-logo-dark.png" alt="BIMyug" width={1200} height={440} priority className="h-10 w-auto sm:h-11" />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const active = item.href !== "/#journey" && pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link href="/login" className="rounded-full px-4 py-2 text-sm font-medium text-white/75 hover:text-white">
            Login
          </Link>
          <Link href="/contact" className="btn-ember !px-5 !py-2.5 !text-sm">
            Enquire Now <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          type="button"
          className="rounded-full p-2 text-white md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl border border-white/10 bg-[#0d0a0c]/95 p-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-white/5 px-2 py-3.5 font-display text-xl font-semibold text-white/90"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/login" className="btn-line !py-3" onClick={() => setOpen(false)}>
              Login
            </Link>
            <Link href="/contact" className="btn-ember !py-3" onClick={() => setOpen(false)}>
              Enquire Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
