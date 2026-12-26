import Link from "next/link";
import { IndianRupee, MessageSquareText, UserPlus, Users, UsersRound, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, formatINR, hoursAgo } from "@/lib/site";
import { Badge, Bars, Empty, PageTitle, Section, Stat } from "@/components/panel/ui";

const IST = 5.5 * 3600_000;
const monthKey = (d: Date) => new Date(d.getTime() + IST).toISOString().slice(0, 7);
const compactINR = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L` : n >= 1000 ? `₹${Math.round(n / 1000)}k` : `₹${n}`;

export default async function AdminDashboard() {
  // Last six calendar months in Indian time, oldest first.
  const now = hoursAgo(-5.5);
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - i), 1));
    return { key: d.toISOString().slice(0, 7), label: d.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }) };
  });
  const since = new Date(`${months[0].key}-01T00:00:00+05:30`);
  const endOfToday = new Date(`${now.toISOString().slice(0, 10)}T23:59:59+05:30`);

  const [newInquiries, students, batches, feeTotals, paidTotals, payments, inquiries, sessions, followUps, joinRequests] =
    await Promise.all([
      db.inquiry.count({ where: { status: "NEW" } }),
      db.student.count(),
      db.batch.count({ where: { status: { in: ["UPCOMING", "ONGOING"] } } }),
      db.enrollment.aggregate({ _sum: { totalFee: true }, where: { status: { not: "DROPPED" } } }),
      db.payment.aggregate({ _sum: { amount: true }, where: { enrollment: { status: { not: "DROPPED" } } } }),
      db.payment.findMany({ where: { paidAt: { gte: since } }, select: { amount: true, paidAt: true } }),
      db.inquiry.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { course: true } }),
      db.classSession.findMany({ where: { startsAt: { gte: new Date() } }, orderBy: { startsAt: "asc" }, take: 6, include: { batch: true } }),
      db.inquiry.findMany({
        where: { status: { in: ["CONTACTED", "FOLLOW_UP", "NEW"] }, followUpAt: { lte: endOfToday } },
        orderBy: { followUpAt: "asc" },
        take: 6,
        include: { course: true },
      }),
      db.joinRequest.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "asc" },
        take: 5,
        include: { batch: true, student: { include: { user: true } } },
      }),
    ]);

  const pending = Math.max(0, (feeTotals._sum.totalFee ?? 0) - (paidTotals._sum.amount ?? 0));
  const feesByMonth = months.map((m) => ({
    label: m.label,
    value: payments.filter((p) => monthKey(p.paidAt) === m.key).reduce((sum, p) => sum + p.amount, 0),
  }));
  const thisMonth = feesByMonth[feesByMonth.length - 1].value;
  const row = "flex items-center gap-3 rounded-2xl border border-[var(--p-line)] p-3.5 transition-colors hover:border-[#f3b6b1] hover:bg-[#fffafa]";

  return (
    <>
      <PageTitle title="Dashboard" subtitle="Inquiries, students, batches and fees at a glance." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Stat icon={MessageSquareText} label="New inquiries" value={newInquiries} hint="Call them first" href="/admin/inquiries?status=NEW" />
        </div>
        <div className="lg:col-span-2">
          <Stat icon={Users} label="Students" value={students} href="/admin/students" />
        </div>
        <div className="lg:col-span-2">
          <Stat icon={UsersRound} label="Active batches" value={batches} href="/admin/batches" />
        </div>
        <div className="lg:col-span-3">
          <Stat icon={IndianRupee} label="Collected this month" value={formatINR(thisMonth)} href="/admin/fees" />
        </div>
        <div className="lg:col-span-3">
          <Stat icon={Wallet} label="Fees pending" value={formatINR(pending)} href="/admin/fees" />
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <Section
          title="Fees collected"
          action={
            <Link href="/admin/analytics" className="text-xs font-semibold text-[var(--p-accent)]">
              Analytics →
            </Link>
          }
        >
          {payments.length === 0 ? <Empty>No payments in the last six months.</Empty> : <Bars data={feesByMonth} format={compactINR} height={200} />}
        </Section>

        <Section title="Follow-ups due">
          {followUps.length === 0 ? (
            <Empty>No follow-ups due today. Set a follow-up date on an inquiry to see it here.</Empty>
          ) : (
            <div className="space-y-2.5">
              {followUps.map((q) => (
                <Link key={q.id} href={`/admin/inquiries/${q.id}`} className={row}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{q.name}</span>
                    <span className="block truncate text-xs text-[var(--p-muted)]">
                      {q.phone} · {q.course?.title ?? "Course not decided"}
                    </span>
                  </span>
                  <span className="whitespace-nowrap text-xs font-semibold text-amber-700">{formatDate(q.followUpAt)}</span>
                </Link>
              ))}
            </div>
          )}
        </Section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Section
          title="Recent inquiries"
          action={
            <Link href="/admin/inquiries" className="text-xs font-semibold text-[var(--p-accent)]">
              View all →
            </Link>
          }
        >
          {inquiries.length === 0 ? (
            <Empty>No inquiries yet. They appear here when someone fills the website form.</Empty>
          ) : (
            <div className="space-y-2.5">
              {inquiries.map((q) => (
                <Link key={q.id} href={`/admin/inquiries/${q.id}`} className={row}>
                  <span className="bubble h-10 w-10 text-xs font-bold">{q.name.slice(0, 1).toUpperCase()}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{q.name}</span>
                    <span className="block truncate text-xs text-[var(--p-muted)]">
                      {q.course?.title ?? "Course not decided"} · {formatDateTime(q.createdAt)}
                    </span>
                  </span>
                  <Badge value={q.status} />
                </Link>
              ))}
            </div>
          )}
        </Section>

        <div className="space-y-6">
          {joinRequests.length > 0 && (
            <Section title="Batch join requests">
              <div className="space-y-2.5">
                {joinRequests.map((r) => (
                  <Link key={r.id} href={`/admin/batches/${r.batchId}?tab=students`} className={row}>
                    <span className="bubble h-10 w-10">
                      <UserPlus size={17} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{r.student.user.name}</span>
                      <span className="block truncate text-xs text-[var(--p-muted)]">wants to join {r.batch.name}</span>
                    </span>
                    <Badge value="PENDING" label="Review" />
                  </Link>
                ))}
              </div>
            </Section>
          )}

          <Section title="Upcoming classes">
            {sessions.length === 0 ? (
              <Empty>No classes scheduled. Open a batch to schedule one.</Empty>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((s) => (
                  <Link key={s.id} href={`/admin/batches/${s.batchId}?tab=classes`} className={row}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold">{s.title}</span>
                      <span className="block truncate text-xs text-[var(--p-muted)]">
                        {s.batch.name} · {formatDateTime(s.startsAt)}
                      </span>
                    </span>
                    <Badge value={s.type} />
                  </Link>
                ))}
              </div>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
