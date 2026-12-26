import { db } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/site";
import { Badge, Empty, Section, Table } from "./ui";

const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : null);

/** One student's full progress across every batch: attendance, tests, assignments and fees. */
export async function Report({ studentId }: { studentId: number }) {
  const student = await db.student.findUnique({
    where: { id: studentId },
    include: {
      user: true,
      enrollments: {
        orderBy: { enrolledAt: "asc" },
        include: {
          payments: true,
          certificate: true,
          batch: {
            include: {
              course: true,
              sessions: { orderBy: { startsAt: "asc" }, include: { attendance: { where: { studentId } } } },
              tests: { where: { published: true }, orderBy: { createdAt: "asc" }, include: { attempts: { where: { studentId } }, subject: true } },
              assignments: { orderBy: { createdAt: "asc" }, include: { submissions: { where: { studentId } } } },
            },
          },
        },
      },
    },
  });
  if (!student) return <Empty>Student not found.</Empty>;

  const all = student.enrollments.map((e) => {
    const marked = e.batch.sessions.filter((s) => s.attendance.length > 0);
    const present = marked.filter((s) => s.attendance[0].status !== "ABSENT").length;
    const done = e.batch.tests.filter((t) => t.attempts[0]?.submittedAt);
    const testScore = done.reduce((sum, t) => sum + t.attempts[0].score, 0);
    const testTotal = done.reduce((sum, t) => sum + t.attempts[0].total, 0);
    const graded = e.batch.assignments.filter((a) => a.submissions[0]?.marks != null);
    const asgScore = graded.reduce((sum, a) => sum + (a.submissions[0].marks ?? 0), 0);
    const asgTotal = graded.reduce((sum, a) => sum + a.maxMarks, 0);
    const paid = e.payments.reduce((sum, p) => sum + p.amount, 0);
    return { e, marked, present, done, testScore, testTotal, graded, asgScore, asgTotal, paid };
  });

  const sum = (key: "present" | "testScore" | "testTotal" | "asgScore" | "asgTotal") => all.reduce((s, r) => s + r[key], 0);
  const markedCount = all.reduce((s, r) => s + r.marked.length, 0);
  const summary = [
    { label: "Attendance", value: pct(sum("present"), markedCount), hint: `${sum("present")} of ${markedCount} classes` },
    { label: "Test average", value: pct(Math.max(0, sum("testScore")), sum("testTotal")), hint: `${all.reduce((s, r) => s + r.done.length, 0)} tests taken` },
    { label: "Assignment average", value: pct(sum("asgScore"), sum("asgTotal")), hint: `${all.reduce((s, r) => s + r.graded.length, 0)} graded` },
  ];

  return (
    <div className="space-y-6">
      <div className="card flex flex-wrap items-center gap-5 p-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff1d6] text-lg font-bold text-[#b7791f]">
          {student.user.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xl font-bold tracking-[-0.01em]">{student.user.name}</p>
          <p className="text-sm text-[var(--p-muted)]">
            {student.enrollmentNo} · {student.user.email}
            {student.user.phone ? ` · ${student.user.phone}` : ""}
          </p>
        </div>
        <p className="text-xs text-[var(--p-muted)]">Report as of {formatDate(new Date())}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {summary.map((s) => (
          <div key={s.label} className="card p-5">
            <p className="text-[13px] font-medium text-[var(--p-muted)]">{s.label}</p>
            <p className="font-display text-3xl font-bold tracking-[-0.02em]">{s.value === null ? "—" : `${s.value}%`}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#eef1f6]">
              <div className="h-full rounded-full bg-[#d32118]" style={{ width: `${s.value ?? 0}%` }} />
            </div>
            <p className="mt-2 text-xs text-[var(--p-muted)]">{s.hint}</p>
          </div>
        ))}
      </div>

      {all.length === 0 && <Empty>This student is not in any batch yet.</Empty>}

      {all.map(({ e, marked, present, paid }) => (
        <Section key={e.id} title={e.batch.name} action={<Badge value={e.status} />}>
          <p className="-mt-2 mb-5 text-xs text-[var(--p-muted)]">
            {e.batch.course.title} · joined {formatDate(e.enrolledAt)}
            {e.certificate ? ` · certificate ${e.certificate.certNo}` : ""}
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["Attendance", marked.length ? `${present}/${marked.length} classes` : "Not marked yet"],
              ["Fees paid", `${formatINR(paid)} of ${formatINR(e.totalFee)}`],
              ["Fee balance", formatINR(Math.max(0, e.totalFee - paid))],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-[#f6f8fb] p-4">
                <p className="text-xs text-[var(--p-muted)]">{label}</p>
                <p className="mt-0.5 font-semibold">{value}</p>
              </div>
            ))}
          </div>

          <h3 className="mb-2 mt-6 text-sm font-semibold">Tests</h3>
          {e.batch.tests.length === 0 ? (
            <Empty>No tests published in this batch.</Empty>
          ) : (
            <Table head={["Test", "Subject", "Score", "Result"]}>
              {e.batch.tests.map((t) => {
                const a = t.attempts[0];
                const p = a?.submittedAt ? pct(Math.max(0, a.score), a.total) : null;
                return (
                  <tr key={t.id}>
                    <td className="font-semibold">{t.title}</td>
                    <td>{t.subject?.name ?? "—"}</td>
                    <td>{a?.submittedAt ? `${a.score}/${a.total}` : "—"}</td>
                    <td>{p === null ? <Badge value="LOST" label="Not attempted" /> : <span className="font-semibold">{p}%</span>}</td>
                  </tr>
                );
              })}
            </Table>
          )}

          <h3 className="mb-2 mt-6 text-sm font-semibold">Assignments</h3>
          {e.batch.assignments.length === 0 ? (
            <Empty>No assignments in this batch.</Empty>
          ) : (
            <Table head={["Assignment", "Due", "Marks", "Feedback"]}>
              {e.batch.assignments.map((a) => {
                const s = a.submissions[0];
                return (
                  <tr key={a.id}>
                    <td className="font-semibold">{a.title}</td>
                    <td className="whitespace-nowrap">{formatDate(a.dueAt)}</td>
                    <td>{s?.marks != null ? `${s.marks}/${a.maxMarks}` : s ? "Submitted, not graded" : "Not submitted"}</td>
                    <td className="text-[var(--p-muted)]">{s?.feedback ?? "—"}</td>
                  </tr>
                );
              })}
            </Table>
          )}
        </Section>
      ))}
    </div>
  );
}
