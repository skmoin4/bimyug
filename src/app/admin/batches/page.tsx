import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { createBatch } from "../actions";

export const metadata = { title: "Batches" };

export default async function BatchesPage({ searchParams }: PageProps<"/admin/batches">) {
  const [batches, courses] = await Promise.all([
    db.batch.findMany({
      orderBy: { startDate: "desc" },
      include: { course: true, _count: { select: { enrollments: true } } },
    }),
    db.course.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } }),
  ]);

  return (
    <>
      <PageTitle title="Batches" subtitle="Each batch holds its students, classes, content, tests and notices." />
      <Flash params={await searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Section>
          {batches.length === 0 ? (
            <Empty>No batches yet. Create the first one from the form.</Empty>
          ) : (
            <Table head={["Batch", "Course", "Start date", "Students", "Status"]}>
              {batches.map((b) => (
                <tr key={b.id}>
                  <td>
                    <Link href={`/admin/batches/${b.id}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {b.name}
                    </Link>
                    <span className="block font-mono text-xs text-[var(--p-muted)]">{b.code}</span>
                  </td>
                  <td>{b.course.title}</td>
                  <td className="whitespace-nowrap">{formatDate(b.startDate)}</td>
                  <td>{b._count.enrollments}</td>
                  <td>
                    <Badge value={b.status} />
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Section>

        <Section title="Create batch" className="self-start">
          {courses.length === 0 ? (
            <Empty>Add a course first.</Empty>
          ) : (
            <form action={createBatch} className="space-y-3">
              <div>
                <label className="label">Batch name *</label>
                <input name="name" className="field" placeholder="ELECTRICAL_MEP_1PM_JAN2027" required />
              </div>
              <div>
                <label className="label">Course *</label>
                <select name="courseId" className="field" required>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Start date *</label>
                  <input name="startDate" type="date" className="field" required />
                </div>
                <div>
                  <label className="label">End date</label>
                  <input name="endDate" type="date" className="field" />
                </div>
              </div>
              <div>
                <label className="label">Timing</label>
                <input name="timing" className="field" placeholder="Mon–Fri, 1:00–2:30 PM" />
              </div>
              <Submit className="btn btn-primary w-full">Create batch</Submit>
            </form>
          )}
        </Section>
      </div>
    </>
  );
}
