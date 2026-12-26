import Link from "next/link";
import { Award } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { formatDate } from "@/lib/site";
import { Empty, PageTitle } from "@/components/panel/ui";

export const metadata = { title: "Certificates" };

export default async function StudentCertificatesPage() {
  const { student } = await requireStudent();
  const certificates = await db.certificate.findMany({
    where: { enrollment: { studentId: student.id } },
    orderBy: { issuedAt: "desc" },
    include: { enrollment: { include: { batch: { include: { course: true } } } } },
  });

  return (
    <div className="max-w-3xl">
      <PageTitle title="Certificates" subtitle="Your certificate appears here once the institute issues it." />
      {certificates.length === 0 ? (
        <Empty>No certificate issued yet. Complete your course to receive one.</Empty>
      ) : (
        <div className="space-y-4">
          {certificates.map((c) => (
            <div key={c.id} className="card flex flex-wrap items-center gap-4 p-5">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--p-tint)] text-[var(--p-accent)]">
                <Award size={24} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.enrollment.batch.course.title}</p>
                <p className="text-xs text-[var(--p-muted)]">
                  Issued {formatDate(c.issuedAt)} · <span className="font-mono">{c.certNo}</span>
                  {c.grade ? ` · Grade ${c.grade}` : ""}
                </p>
              </div>
              <Link href={`/certificate/${c.certNo}`} target="_blank" className="btn btn-primary">
                View / Download
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
