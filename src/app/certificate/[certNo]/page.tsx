import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, site } from "@/lib/site";
import { PrintButton } from "./PrintButton";

export const metadata: Metadata = { title: "Certificate", robots: { index: false } };
export const dynamic = "force-dynamic";

// Public page: anyone holding the certificate number can view and verify it.
export default async function CertificatePage({ params }: PageProps<"/certificate/[certNo]">) {
  const { certNo } = await params;
  const cert = await db.certificate.findUnique({
    where: { certNo },
    include: { enrollment: { include: { student: { include: { user: true } }, batch: { include: { course: true } } } } },
  });
  if (!cert) notFound();
  const { student, batch } = cert.enrollment;

  return (
    <main className="flex flex-1 flex-col items-center bg-ink-950 px-4 py-8 print:bg-white print:p-0">
      <div className="mb-5 flex w-full max-w-5xl items-center justify-between gap-4 print:hidden">
        <p className="rounded-full bg-green-500/15 px-4 py-1.5 text-xs font-semibold text-green-300">
          ✓ Verified certificate issued by {site.name}
        </p>
        <PrintButton />
      </div>

      <article className="relative aspect-[297/210] w-full max-w-5xl overflow-hidden bg-white text-center text-ink-900 shadow-2xl print:max-w-none print:shadow-none">
        <div className="brand-gradient absolute inset-x-0 top-0 h-[3.5%]" />
        <div className="brand-gradient absolute inset-x-0 bottom-0 h-[3.5%]" />
        <div className="absolute inset-[5%] border-2 border-brand-200" />

        <div className="relative flex h-full flex-col items-center justify-center px-[10%] py-[8%]">
          <Image src="/bimyug-logo.png" alt="BIMyug" width={1200} height={440} priority className="h-[14%] w-auto" />
          <p className="mt-[3%] text-[clamp(0.6rem,1.3vw,0.95rem)] font-semibold uppercase tracking-[0.35em] text-brand-600">
            Certificate of Completion
          </p>
          <p className="mt-[2.5%] text-[clamp(0.6rem,1.2vw,0.9rem)] text-ink-500">This is to certify that</p>
          <h1 className="mt-[1%] font-display text-[clamp(1.3rem,4vw,3rem)] font-bold leading-tight">{student.user.name}</h1>
          <p className="mt-[1.5%] text-[clamp(0.6rem,1.2vw,0.9rem)] text-ink-500">has successfully completed the course</p>
          <h2 className="mt-[1%] font-display text-[clamp(0.95rem,2.4vw,1.8rem)] font-semibold text-brand-600">
            {batch.course.title}
          </h2>
          <p className="mt-[1.5%] text-[clamp(0.55rem,1.1vw,0.85rem)] text-ink-700">
            Duration: {batch.course.duration}
            {cert.grade ? ` · Grade: ${cert.grade}` : ""}
          </p>

          <div className="mt-auto grid w-full grid-cols-3 items-end gap-4 text-[clamp(0.5rem,1vw,0.8rem)]">
            <div className="text-left">
              <p className="font-semibold">{formatDate(cert.issuedAt)}</p>
              <p className="text-ink-500">Date of issue</p>
            </div>
            <div>
              <p className="font-mono font-semibold">{cert.certNo}</p>
              <p className="text-ink-500">Certificate no.</p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{student.enrollmentNo}</p>
              <p className="text-ink-500">Enrollment no.</p>
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
