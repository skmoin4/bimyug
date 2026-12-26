import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";
import { formatDate, formatINR, site } from "@/lib/site";
import { PrintButton } from "@/app/certificate/[certNo]/PrintButton";

export const metadata: Metadata = { title: "Fee receipt", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Printable fee receipt. Visible to staff and to the student it belongs to. */
export default async function ReceiptPage({ params }: PageProps<"/receipt/[receiptNo]">) {
  const { receiptNo } = await params;
  const user = await getUser();
  if (!user) redirect("/login");

  const payment = await db.payment.findUnique({
    where: { receiptNo },
    include: {
      enrollment: {
        include: { student: { include: { user: true } }, batch: { include: { course: true } }, payments: true },
      },
    },
  });
  if (!payment) notFound();
  const { student, batch, payments, totalFee } = payment.enrollment;
  if (user.role === "STUDENT" && student.userId !== user.id) notFound();

  // Balance as it stood right after this payment.
  const paidTillThis = payments.filter((p) => p.paidAt <= payment.paidAt).reduce((sum, p) => sum + p.amount, 0);
  const rows = [
    ["Received from", student.user.name],
    ["Enrollment no.", student.enrollmentNo],
    ["Course", batch.course.title],
    ["Batch", batch.name],
    ["Payment mode", payment.mode.replace("_", " ")],
    ["Reference", payment.reference ?? "—"],
  ];

  return (
    <main className="flex flex-1 flex-col items-center bg-[#f2f5fa] px-4 py-8 print:bg-white print:p-0">
      <div className="mb-5 flex w-full max-w-2xl justify-end print:hidden">
        <PrintButton />
      </div>

      <article className="w-full max-w-2xl rounded-2xl bg-white p-8 shadow-xl print:max-w-none print:rounded-none print:shadow-none sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6 border-b border-line pb-6">
          <Image src="/bimyug-logo.png" alt="BIMyug" width={1200} height={440} priority className="h-16 w-auto" />
          <div className="text-right text-sm">
            <p className="font-display text-xl font-bold">Fee Receipt</p>
            <p className="mt-1 font-mono font-semibold">{payment.receiptNo}</p>
            <p className="text-ink-500">{formatDate(payment.paidAt)}</p>
          </div>
        </header>

        <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs text-ink-500">{label}</dt>
              <dd className="mt-0.5 break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="brand-gradient mt-8 flex items-center justify-between rounded-xl px-6 py-5 text-white">
          <span className="text-sm">Amount received</span>
          <span className="font-display text-3xl font-bold">{formatINR(payment.amount)}</span>
        </div>

        <dl className="mt-6 grid grid-cols-3 gap-4 text-sm">
          {[
            ["Total course fee", formatINR(totalFee)],
            ["Paid so far", formatINR(paidTillThis)],
            ["Balance", formatINR(Math.max(0, totalFee - paidTillThis))],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-paper p-4">
              <dt className="text-xs text-ink-500">{label}</dt>
              <dd className="mt-0.5 font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        {payment.note && <p className="mt-6 text-sm text-ink-700">Note: {payment.note}</p>}

        <footer className="mt-10 flex items-end justify-between border-t border-line pt-6 text-xs text-ink-500">
          <p>
            {site.name} · {site.phone} · {site.email}
            <br />
            This is a computer-generated receipt.
          </p>
          <p className="text-right">
            <span className="mb-1 block h-8 w-40 border-b border-ink-300" />
            Authorised signatory
          </p>
        </footer>
      </article>
    </main>
  );
}
