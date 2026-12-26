import Link from "next/link";
import { CalendarDays, ClipboardCheck, NotebookPen, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { studentBatchIds } from "@/lib/student";
import { formatDate, formatDateTime, formatINR, hoursAgo } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section, Stat } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { requestJoin } from "./actions";
import { buildSchedule, overdueAmount } from "@/lib/fees";

export default async function StudentDashboard({ searchParams }: PageProps<"/student">) {
  const { user, student } = await requireStudent();
  const batchIds = await studentBatchIds(student.id);

  const [enrollments, sessions, notices, openTests, openAssignments] = await Promise.all([
    db.enrollment.findMany({
      where: { studentId: student.id, status: { not: "DROPPED" } },
      include: { batch: { include: { course: true } }, payments: true, installments: true },
    }),
    db.classSession.findMany({
      where: { batchId: { in: batchIds }, startsAt: { gte: hoursAgo(2) } },
      orderBy: { startsAt: "asc" },
      take: 5,
      include: { batch: true },
    }),
    db.notice.findMany({
      where: { batchId: { in: batchIds } },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { batch: true },
    }),
    db.test.count({
      where: { batchId: { in: batchIds }, published: true, attempts: { none: { studentId: student.id, submittedAt: { not: null } } } },
    }),
    db.assignment.count({
      where: { batchId: { in: batchIds }, submissions: { none: { studentId: student.id } } },
    }),
  ]);
  const pending = await db.joinRequest.findMany({
    where: { studentId: student.id, status: "PENDING" },
    include: { batch: true },
  });
  const overdue = enrollments.reduce(
    (sum, e) => sum + overdueAmount(buildSchedule(e.installments, e.payments.reduce((s, p) => s + p.amount, 0), hoursAgo(0))),
    0,
  );
  const balance = enrollments.reduce(
    (sum, e) => sum + Math.max(0, e.totalFee - e.payments.reduce((s, p) => s + p.amount, 0)),
    0,
  );

  return (
    <>
      <PageTitle title={`Welcome, ${user.name.split(" ")[0]}`} subtitle={`Enrollment no. ${student.enrollmentNo}`} />
      <Flash params={await searchParams} />
      {overdue > 0 && (
        <Link href="/student/fees" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#f6c5c1] bg-[#fdeceb] px-5 py-4 text-sm text-[#931a15]">
          <span>
            <strong>{formatINR(overdue)}</strong> of your fee is overdue. Please pay at the institute office.
          </span>
          <span className="font-semibold">View fee plan →</span>
        </Link>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={CalendarDays} label="Upcoming classes" value={sessions.length} href="/student/classes" />
        <Stat icon={ClipboardCheck} label="Tests to attempt" value={openTests} href="/student/tests" />
        <Stat icon={NotebookPen} label="Assignments pending" value={openAssignments} href="/student/assignments" />
        <Stat icon={Wallet} label="Fee balance" value={formatINR(balance)} href="/student/fees" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Section title="My batches">
          {enrollments.length === 0 ? (
            <Empty>You are not added to a batch yet. The institute will assign your batch shortly.</Empty>
          ) : (
            <div className="space-y-3">
              {enrollments.map((e) => (
                <div key={e.id} className="rounded-xl border border-[var(--p-line)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="break-words font-semibold">{e.batch.name}</p>
                    <Badge value={e.status} />
                  </div>
                  <p className="mt-1 text-sm text-[var(--p-muted)]">{e.batch.course.title}</p>
                  <p className="mt-2 text-xs text-[var(--p-muted)]">
                    Starts {formatDate(e.batch.startDate)}
                    {e.batch.timing ? ` · ${e.batch.timing}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Upcoming classes"
          action={
            <Link href="/student/classes" className="text-xs font-semibold text-[var(--p-accent)]">
              View all →
            </Link>
          }
        >
          {sessions.length === 0 ? (
            <Empty>No class scheduled right now.</Empty>
          ) : (
            <div className="space-y-3">
              {sessions.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--p-line)] p-4">
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-xs text-[var(--p-muted)]">
                      {formatDateTime(s.startsAt)} · {s.durationMin} min
                      {s.location ? ` · ${s.location}` : ""}
                    </p>
                  </div>
                  {s.type === "LIVE" && s.meetingLink ? (
                    <a href={s.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary py-1.5 text-xs">
                      Join class
                    </a>
                  ) : (
                    <Badge value={s.type} />
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Join a batch" className="xl:col-span-2">
          <div className="flex flex-wrap items-end gap-6">
            <form action={requestJoin} className="flex flex-wrap items-end gap-3">
              <div>
                <label className="label" htmlFor="batch-code">
                  Batch code from your institute
                </label>
                <input id="batch-code" name="code" className="field w-56 font-mono" placeholder="e.g. ed2jr9" required />
              </div>
              <Submit>Request to join</Submit>
            </form>
            {pending.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {pending.map((p) => (
                  <li key={p.id} className="flex items-center gap-2 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800">
                    {p.batch.name} · waiting for approval
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Section>

        <Section title="Notice board" className="xl:col-span-2">
          {notices.length === 0 ? (
            <Empty>No notices.</Empty>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {notices.map((n) => (
                <div key={n.id} className="rounded-xl border border-[var(--p-line)] p-4">
                  <p className="font-semibold">{n.title}</p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-[#3b4358]">{n.body}</p>
                  <p className="mt-2 text-xs text-[var(--p-muted)]">
                    {n.batch?.name} · {formatDateTime(n.createdAt)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </>
  );
}
