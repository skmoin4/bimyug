import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/site";
import { Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";

export const metadata = { title: "Certificates" };

export default async function CertificatesPage({ searchParams }: PageProps<"/admin/certificates">) {
  const certificates = await db.certificate.findMany({
    orderBy: { issuedAt: "desc" },
    include: { enrollment: { include: { student: { include: { user: true } }, batch: { include: { course: true } } } } },
  });

  return (
    <>
      <PageTitle
        title="Certificates"
        subtitle="Issue a certificate from the student page once the course is complete and fees are cleared."
      />
      <Flash params={await searchParams} />
      <Section>
        {certificates.length === 0 ? (
          <Empty>No certificates issued yet.</Empty>
        ) : (
          <Table head={["Certificate no.", "Student", "Course", "Grade", "Issued", ""]}>
            {certificates.map((c) => (
              <tr key={c.id}>
                <td className="font-mono text-xs">{c.certNo}</td>
                <td>
                  <Link href={`/admin/students/${c.enrollment.studentId}`} className="font-semibold hover:text-[var(--p-accent)]">
                    {c.enrollment.student.user.name}
                  </Link>
                </td>
                <td>{c.enrollment.batch.course.title}</td>
                <td>{c.grade ?? "—"}</td>
                <td className="whitespace-nowrap">{formatDate(c.issuedAt)}</td>
                <td className="text-right">
                  <Link href={`/certificate/${c.certNo}`} target="_blank" className="btn btn-ghost py-1.5 text-xs">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Section>
    </>
  );
}
