"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  IndianRupee,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessagesSquare,
  UserRoundCheck,
  MessageSquareText,
  NotebookPen,
  UserCog,
  Users,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/actions/auth";

const icons: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  inquiries: MessageSquareText,
  students: Users,
  batches: UsersRound,
  courses: BookOpen,
  fees: IndianRupee,
  certificates: Award,
  classes: CalendarDays,
  content: FileText,
  tests: ClipboardCheck,
  assignments: NotebookPen,
  notices: Megaphone,
  profile: GraduationCap,
  analytics: BarChart3,
  people: UserCog,
  chats: MessagesSquare,
  sessions: UserRoundCheck,
};

export type PanelLink = { href: string; label: string; icon: keyof typeof icons | string; badge?: number };

export function PanelShell({
  links,
  user,
  roleLabel,
  children,
}: {
  links: PanelLink[];
  user: { name: string; email: string };
  roleLabel: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const root = links[0].href;
  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const sidebar = (
    <div className="flex h-full flex-col">
      <Link href={root} className="block px-6 pb-4 pt-6">
        <Image src="/bimyug-logo.png" alt="BIMyug" width={1200} height={440} priority className="h-12 w-auto" />
      </Link>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
        {links.map((link) => {
          const Icon = icons[link.icon] ?? LayoutDashboard;
          const active = link.href === root ? pathname === root : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3.5 rounded-xl px-4 py-3 text-[0.95rem] font-medium transition-colors ${
                active ? "bg-[var(--p-tint)] font-semibold text-[var(--p-accent)]" : "text-[#6b7486] hover:bg-[#f5f7fb] hover:text-[#141a26]"
              }`}
            >
              {active && <span className="absolute -right-3 bottom-2 top-2 w-1 rounded-l-full bg-[var(--p-accent)]" />}
              <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
              {link.label}
              {!!link.badge && (
                <span className="ml-auto rounded-full bg-[var(--p-accent)] px-2 py-0.5 text-[11px] font-semibold text-white">
                  {link.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-2 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 rounded-xl bg-[var(--p-accent)] px-4 py-3 text-sm font-semibold text-white shadow-[0_10px_20px_-12px_rgba(211,33,24,.9)] hover:brightness-95"
        >
          <ExternalLink size={16} /> View website
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-[#6b7486] hover:bg-[#f5f7fb] hover:text-[#141a26]"
          >
            <LogOut size={16} />
            Log out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="panel flex min-h-screen flex-1">
      <aside className="sticky top-0 hidden h-screen w-[17rem] shrink-0 p-4 pr-0 lg:block print:!hidden">
        <div className="h-full overflow-hidden rounded-[1.6rem] bg-white shadow-[var(--p-shadow)]">{sidebar}</div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-[#141a26]/50" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72 bg-white shadow-xl">{sidebar}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-[var(--p-bg)]/90 px-4 py-4 backdrop-blur sm:px-6 lg:px-8 print:hidden">
          <button
            type="button"
            className="rounded-xl bg-white p-2.5 shadow-[var(--p-shadow)] lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
          <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--p-accent)] shadow-[var(--p-shadow)]">
            {roleLabel} panel
          </span>
          <div className="ml-auto flex items-center gap-3 rounded-2xl bg-white py-2 pl-2 pr-4 shadow-[var(--p-shadow)]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff1d6] text-xs font-bold text-[#b7791f]">
              {initials}
            </span>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold leading-tight">{user.name}</p>
              <p className="text-[11px] text-[#6b7486]">{user.email}</p>
            </div>
          </div>
        </header>
        <main className="min-w-0 flex-1 px-4 pb-10 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
