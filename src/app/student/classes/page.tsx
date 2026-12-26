import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { studentBatchIds } from "@/lib/student";
import { formatDateTime, hoursAgo } from "@/lib/site";
import { Badge, Empty, PageTitle, Section, Table } from "@/components/panel/ui";

export const metadata = { title: "Classes" };

export default async function StudentClassesPage() {
  const { student } = await requireStudent();
  const batchIds = await studentBatchIds(student.id);
  const sessions = await db.classSession.findMany({
    where: { batchId: { in: batchIds } },
    orderBy: { startsAt: "desc" },
    include: { batch: true, attendance: { where: { studentId: student.id } } },
  });

  const cutoff = hoursAgo(2).getTime();
  const upcoming = sessions.filter((s) => s.startsAt.getTime() >= cutoff).reverse();
  const past = sessions.filter((s) => s.startsAt.getTime() < cutoff);
  const marked = past.filter((s) => s.attendance.length > 0);
  const attended = marked.filter((s) => s.attendance[0].status !== "ABSENT").length;

  return (
    <>
      <PageTitle
        title="Classes"
        subtitle={marked.length ? `Attendance: ${attended} of ${marked.length} classes (${Math.round((attended / marked.length) * 100)}%)` : undefined}
      />

      <div className="space-y-6">
        <Section title="Upcoming">
          {upcoming.length === 0 ? (
            <Empty>No upcoming class.</Empty>
          ) : (
            <div className="space-y-3">
              {upcoming.map((s) => (
                <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--p-line)] p-4">
                  <div>
                    <p className="font-semibold">{s.title}</p>
                    <p className="text-xs text-[var(--p-muted)]">
                      {s.batch.name} · {formatDateTime(s.startsAt)} · {s.durationMin} min
                      {s.location ? ` · ${s.location}` : ""}
                    </p>
                  </div>
                  {s.type === "LIVE" && s.meetingLink ? (
                    <a href={s.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary py-1.5 text-xs">
                      Join class
                    </a>
                  ) : (
                    <Badge value={s.type} label={s.type === "LIVE" ? "Link coming soon" : "Classroom"} />
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section title="Past classes">
          {past.length === 0 ? (
            <Empty>No past classes yet.</Empty>
          ) : (
            <Table head={["Class", "Batch", "Date", "Attendance", "Recording"]}>
              {past.map((s) => (
                <tr key={s.id}>
                  <td className="font-semibold">{s.title}</td>
                  <td>{s.batch.name}</td>
                  <td className="whitespace-nowrap">{formatDateTime(s.startsAt)}</td>
                  <td>{s.attendance[0] ? <Badge value={s.attendance[0].status} /> : <span className="text-[var(--p-muted)]">Not marked</span>}</td>
                  <td>
                    {s.recordingUrl ? (
                      <a href={s.recordingUrl} target="_blank" rel="noreferrer" className="btn btn-ghost py-1.5 text-xs">
                        ▶ Watch
                      </a>
                    ) : (
                      <span className="text-[var(--p-muted)]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Section>
      </div>
    </>
  );
}
