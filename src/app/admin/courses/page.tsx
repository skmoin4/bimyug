import Link from "next/link";
import { db } from "@/lib/db";
import { formatINR } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";

export const metadata = { title: "Courses" };

export default async function CoursesAdminPage({ searchParams }: PageProps<"/admin/courses">) {
  const courses = await db.course.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { batches: true, inquiries: true } } },
  });

  return (
    <>
      <PageTitle title="Courses" subtitle="Courses shown on the website and used for batches.">
        <Link href="/admin/courses/new" className="btn btn-primary">
          + New course
        </Link>
      </PageTitle>
      <Flash params={await searchParams} />
      <Section>
        {courses.length === 0 ? (
          <Empty>No courses yet.</Empty>
        ) : (
          <Table head={["Course", "Duration", "Fee", "Batches", "Inquiries", "Website"]}>
            {courses.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link href={`/admin/courses/${c.id}`} className="font-semibold hover:text-[var(--p-accent)]">
                    {c.title}
                  </Link>
                  <span className="block text-xs text-[var(--p-muted)]">{c.discipline}</span>
                </td>
                <td>{c.duration}</td>
                <td>{c.fee ? formatINR(c.fee) : "On request"}</td>
                <td>{c._count.batches}</td>
                <td>{c._count.inquiries}</td>
                <td>
                  <Badge value={c.published ? "ACTIVE" : "LOST"} label={c.published ? "Published" : "Hidden"} />
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </>
  );
}
