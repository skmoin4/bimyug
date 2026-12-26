import { IndianRupee, Percent, TrendingUp, UserCheck } from "lucide-react";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/site";
import { Bars, Empty, HBars, PageTitle, Section, Stat } from "@/components/panel/ui";

export const metadata = { title: "Analytics" };

const IST = 5.5 * 3600_000;
/** "2026-12" style key for the month a date falls in, in Indian time. */
const monthKey = (d: Date) => new Date(d.getTime() + IST).toISOString().slice(0, 7);

function lastMonths(count: number) {
  const now = new Date(Date.now() + IST);
  const list: { key: string; label: string }[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    list.push({
      key: d.toISOString().slice(0, 7),
      label: d.toLocaleString("en-IN", { month: "short", timeZone: "UTC" }),
    });
  }
  return list;
}

const compactINR = (n: number) =>
  n >= 100000 ? `₹${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L` : n >= 1000 ? `₹${Math.round(n / 1000)}k` : `₹${n}`;

export default async function AnalyticsPage() {
  const months = lastMonths(6);
  const since = new Date(`${months[0].key}-01T00:00:00+05:30`);

  const [byStatus, bySource, byCourse, payments, students, batches] = await Promise.all([
    db.inquiry.groupBy({ by: ["status"], _count: true }),
    db.inquiry.groupBy({ by: ["source"], _count: true }),
    db.inquiry.groupBy({ by: ["courseId"], _count: true }),
    db.payment.findMany({ where: { paidAt: { gte: since } }, select: { amount: true, paidAt: true } }),
    db.student.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
    db.batch.findMany({
      where: { sessions: { some: { attendance: { some: {} } } } },
      select: { name: true, sessions: { select: { attendance: { select: { status: true } } } } },
    }),
  ]);
  const courses = await db.course.findMany({ select: { id: true, title: true } });

  const count = (s: string) => byStatus.find((r) => r.status === s)?._count ?? 0;
  const total = byStatus.reduce((sum, r) => sum + r._count, 0);
  const converted = count("CONVERTED");
  const collected = payments.reduce((sum, p) => sum + p.amount, 0);

  const funnel = [
    { label: "New", value: count("NEW") },
    { label: "Contacted", value: count("CONTACTED") },
    { label: "Follow-up", value: count("FOLLOW_UP") },
    { label: "Converted", value: converted },
    { label: "Lost", value: count("LOST") },
  ];
  const feesByMonth = months.map((m) => ({
    label: m.label,
    value: payments.filter((p) => monthKey(p.paidAt) === m.key).reduce((sum, p) => sum + p.amount, 0),
  }));
  const admissionsByMonth = months.map((m) => ({
    label: m.label,
    value: students.filter((s) => monthKey(s.createdAt) === m.key).length,
  }));
  const sources = bySource.map((r) => ({ label: r.source, value: r._count })).sort((a, b) => b.value - a.value);
  const courseDemand = byCourse
    .map((r) => ({ label: courses.find((c) => c.id === r.courseId)?.title ?? "Not decided", value: r._count }))
    .sort((a, b) => b.value - a.value);
  const attendance = batches
    .map((b) => {
      const marks = b.sessions.flatMap((s) => s.attendance);
      const present = marks.filter((a) => a.status !== "ABSENT").length;
      return { label: b.name, value: marks.length ? Math.round((present / marks.length) * 100) : 0 };
    })
    .sort((a, b) => b.value - a.value);

  return (
    <>
      <PageTitle title="Analytics" subtitle="Inquiries, admissions, fees and attendance over the last six months." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={TrendingUp} label="Total inquiries" value={total} />
        <Stat icon={UserCheck} label="Converted to admission" value={converted} />
        <Stat icon={Percent} label="Conversion rate" value={total ? `${Math.round((converted / total) * 100)}%` : "—"} />
        <Stat icon={IndianRupee} label="Collected (6 months)" value={formatINR(collected)} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Section title="Fees collected per month">
          {collected === 0 ? <Empty>No payments in this period.</Empty> : <Bars data={feesByMonth} format={compactINR} />}
        </Section>
        <Section title="New admissions per month">
          {students.length === 0 ? <Empty>No admissions in this period.</Empty> : <Bars data={admissionsByMonth} />}
        </Section>
        <Section title="Inquiries by stage">{total === 0 ? <Empty>No inquiries yet.</Empty> : <Bars data={funnel} />}</Section>
        <Section title="Attendance by batch">
          {attendance.length === 0 ? <Empty>No attendance marked yet.</Empty> : <HBars data={attendance} format={(n) => `${n}%`} />}
        </Section>
        <Section title="Where inquiries come from">
          {sources.length === 0 ? <Empty>No inquiries yet.</Empty> : <HBars data={sources} />}
        </Section>
        <Section title="Course demand (inquiries)">
          {courseDemand.length === 0 ? <Empty>No inquiries yet.</Empty> : <HBars data={courseDemand} />}
        </Section>
      </div>
    </>
  );
}
