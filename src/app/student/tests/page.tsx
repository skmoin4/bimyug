import Link from "next/link";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { studentBatchIds } from "@/lib/student";
import { Badge, Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";

export const metadata = { title: "Tests" };

export default async function StudentTestsPage({ searchParams }: PageProps<"/student/tests">) {
  const { student } = await requireStudent();
  const batchIds = await studentBatchIds(student.id);
  const tests = await db.test.findMany({
    where: { batchId: { in: batchIds }, published: true },
    orderBy: { createdAt: "desc" },
    include: { batch: true, subject: true, _count: { select: { questions: true } }, attempts: { where: { studentId: student.id } } },
  });

  return (
    <>
      <PageTitle title="Tests" subtitle="Each test is timed and can be attempted once. The timer starts when you press Start and cannot be paused." />
      <Flash params={await searchParams} />
      <Section>
        {tests.length === 0 ? (
          <Empty>No tests available yet.</Empty>
        ) : (
          <Table head={["Test", "Subject", "Questions", "Time", "Negative", "Result", ""]}>
            {tests.map((t) => {
              const attempt = t.attempts[0];
              const done = !!attempt?.submittedAt;
              return (
                <tr key={t.id}>
                  <td>
                    <span className="font-semibold">{t.title}</span>
                    <span className="block text-xs text-[var(--p-muted)]">{t.batch.name}</span>
                  </td>
                  <td>{t.subject?.name ?? "—"}</td>
                  <td>{t._count.questions}</td>
                  <td>{t.durationMin} min</td>
                  <td>{t.negativeMark > 0 ? `−${t.negativeMark}` : "None"}</td>
                  <td>
                    {done ? (
                      <span className="font-semibold">
                        {attempt.score}/{attempt.total}
                      </span>
                    ) : attempt ? (
                      <Badge value="PENDING" label="In progress" />
                    ) : (
                      <Badge value="NEW" label="Not attempted" />
                    )}
                  </td>
                  <td className="text-right">
                    <Link href={`/student/tests/${t.id}`} className={`btn py-1.5 text-xs ${done ? "btn-ghost" : "btn-primary"}`}>
                      {done ? "View result" : attempt ? "Continue" : "Open test"}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Section>
    </>
  );
}
