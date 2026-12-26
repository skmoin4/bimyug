import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate, formatINR, hoursAgo } from "@/lib/site";
import { buildSchedule, overdueAmount, whatsappLink } from "@/lib/fees";
import { Badge } from "@/components/panel/ui";
import { Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";

export const metadata = { title: "Fees" };

export default async function FeesPage({ searchParams }: PageProps<"/admin/fees">) {
  const [enrollments, payments] = await Promise.all([
    db.enrollment.findMany({
      where: { status: { not: "DROPPED" } },
      include: { student: { include: { user: true } }, batch: { include: { course: true } }, payments: true, installments: true },
    }),
    db.payment.findMany({
      orderBy: { paidAt: "desc" },
      take: 50,
      include: { enrollment: { include: { student: { include: { user: true } }, batch: true } } },
    }),
  ]);

  const dues = enrollments
    .map((e) => {
      const paid = e.payments.reduce((sum, p) => sum + p.amount, 0);
      return { e, paid, balance: e.totalFee - paid };
    })
    .filter((d) => d.balance > 0)
    .sort((a, b) => b.balance - a.balance);

  const now = hoursAgo(0);
  // Installments whose due date has passed and are not fully covered by payments.
  const overdue = enrollments
    .map((e) => {
      const paid = e.payments.reduce((sum, p) => sum + p.amount, 0);
      const schedule = buildSchedule(e.installments, paid, now);
      const late = schedule.filter((s) => s.status === "OVERDUE");
      return { e, amount: overdueAmount(schedule), since: late[0]?.dueDate };
    })
    .filter((r) => r.amount > 0)
    .sort((a, b) => (a.since?.getTime() ?? 0) - (b.since?.getTime() ?? 0));

  const totalFee = enrollments.reduce((sum, e) => sum + e.totalFee, 0);
  const totalPaid = enrollments.reduce((sum, e) => sum + e.payments.reduce((s, p) => s + p.amount, 0), 0);

  return (
    <>
      <PageTitle title="Fees" subtitle="Record payments from the student page. Pending balances and recent receipts are listed here." />
      <Flash params={await searchParams} />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          ["Total fees", formatINR(totalFee)],
          ["Collected", formatINR(totalPaid)],
          ["Pending", formatINR(Math.max(0, totalFee - totalPaid))],
        ].map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-xs font-medium text-[var(--p-muted)]">{label}</p>
            <p className="font-display text-2xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {overdue.length > 0 && (
        <Section title={`Overdue installments (${overdue.length})`} className="mb-6">
          <Table head={["Student", "Batch", "Due since", "Overdue", ""]}>
            {overdue.map(({ e, amount, since }) => {
              const link = whatsappLink(
                e.student.user.phone,
                `Hello ${e.student.user.name}, this is a reminder from BIMyug. Your fee installment of Rs. ${amount} for ${e.batch.course.title} is overdue. Please pay at the earliest. Thank you.`,
              );
              return (
                <tr key={e.id}>
                  <td>
                    <Link href={`/admin/students/${e.studentId}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {e.student.user.name}
                    </Link>
                    <span className="block text-xs text-[var(--p-muted)]">{e.student.user.phone ?? "No phone"}</span>
                  </td>
                  <td>{e.batch.name}</td>
                  <td className="whitespace-nowrap">{formatDate(since)}</td>
                  <td>
                    <Badge value="DROPPED" label={formatINR(amount)} />
                  </td>
                  <td className="text-right">
                    {link ? (
                      <a href={link} target="_blank" rel="noreferrer" className="btn btn-ghost py-1.5 text-xs">
                        WhatsApp reminder
                      </a>
                    ) : (
                      <span className="text-xs text-[var(--p-muted)]">Add phone to remind</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </Table>
        </Section>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Section title={`Pending fees (${dues.length})`}>
          {dues.length === 0 ? (
            <Empty>No pending fees.</Empty>
          ) : (
            <Table head={["Student", "Batch", "Paid", "Balance"]}>
              {dues.map(({ e, paid, balance }) => (
                <tr key={e.id}>
                  <td>
                    <Link href={`/admin/students/${e.studentId}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {e.student.user.name}
                    </Link>
                    <span className="block text-xs text-[var(--p-muted)]">{e.student.user.phone ?? ""}</span>
                  </td>
                  <td>{e.batch.name}</td>
                  <td>
                    {formatINR(paid)} <span className="text-xs text-[var(--p-muted)]">of {formatINR(e.totalFee)}</span>
                  </td>
                  <td className="font-semibold text-[#b81c15]">{formatINR(balance)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Section>

        <Section title="Recent payments">
          {payments.length === 0 ? (
            <Empty>No payments recorded yet.</Empty>
          ) : (
            <Table head={["Receipt", "Student", "Date", "Mode", "Amount"]}>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono text-xs">{p.receiptNo}</td>
                  <td>
                    <Link href={`/admin/students/${p.enrollment.studentId}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {p.enrollment.student.user.name}
                    </Link>
                    <span className="block text-xs text-[var(--p-muted)]">{p.enrollment.batch.name}</span>
                  </td>
                  <td className="whitespace-nowrap">{formatDate(p.paidAt)}</td>
                  <td>{p.mode.replace("_", " ")}</td>
                  <td className="font-semibold">{formatINR(p.amount)}</td>
                </tr>
              ))}
            </Table>
          )}
        </Section>
      </div>
    </>
  );
}
