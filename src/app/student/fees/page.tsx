import Link from "next/link";
import { db } from "@/lib/db";
import { buildSchedule, overdueAmount } from "@/lib/fees";
import { requireStudent } from "@/lib/session";
import { formatDate, formatINR, hoursAgo } from "@/lib/site";
import { Badge, Empty, PageTitle, Section, Table } from "@/components/panel/ui";

export const metadata = { title: "Fees" };

export default async function StudentFeesPage() {
  const { student } = await requireStudent();
  const now = hoursAgo(0);
  const enrollments = await db.enrollment.findMany({
    where: { studentId: student.id },
    orderBy: { enrolledAt: "desc" },
    include: { batch: { include: { course: true } }, payments: { orderBy: { paidAt: "desc" } }, installments: true },
  });

  return (
    <div className="max-w-4xl">
      <PageTitle title="Fees" subtitle="Your installment plan, balance and payment receipts. Pay at the institute office to update the balance." />
      <div className="space-y-6">
        {enrollments.length === 0 && <Empty>No fee record yet.</Empty>}
        {enrollments.map((e) => {
          const paid = e.payments.reduce((sum, p) => sum + p.amount, 0);
          const schedule = buildSchedule(e.installments, paid, now);
          const overdue = overdueAmount(schedule);
          return (
            <Section key={e.id} title={e.batch.course.title} action={overdue > 0 ? <Badge value="DROPPED" label={`${formatINR(overdue)} overdue`} /> : undefined}>
              <p className="-mt-2 mb-4 text-xs text-[var(--p-muted)]">{e.batch.name}</p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["Total fee", formatINR(e.totalFee)],
                  ["Paid", formatINR(paid)],
                  ["Balance", formatINR(Math.max(0, e.totalFee - paid))],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl bg-[#f6f8fb] p-4">
                    <p className="text-xs text-[var(--p-muted)]">{label}</p>
                    <p className="font-display text-lg font-bold">{value}</p>
                  </div>
                ))}
              </div>

              {schedule.length > 0 && (
                <>
                  <h3 className="mb-2 mt-6 text-sm font-semibold">Installment plan</h3>
                  <Table head={["Due date", "Amount", "Paid", "Status"]}>
                    {schedule.map((s) => (
                      <tr key={s.id}>
                        <td className="whitespace-nowrap">{formatDate(s.dueDate)}</td>
                        <td className="font-semibold">{formatINR(s.amount)}</td>
                        <td>{formatINR(s.paid)}</td>
                        <td>
                          <Badge
                            value={s.status === "PAID" ? "ACTIVE" : s.status === "OVERDUE" ? "DROPPED" : "PENDING"}
                            label={s.status === "PARTIAL" ? "Part paid" : s.status.charAt(0) + s.status.slice(1).toLowerCase()}
                          />
                        </td>
                      </tr>
                    ))}
                  </Table>
                </>
              )}

              <h3 className="mb-2 mt-6 text-sm font-semibold">Receipts</h3>
              {e.payments.length === 0 ? (
                <Empty>No payment recorded yet.</Empty>
              ) : (
                <Table head={["Receipt no.", "Date", "Mode", "Amount", ""]}>
                  {e.payments.map((p) => (
                    <tr key={p.id}>
                      <td className="font-mono text-xs">{p.receiptNo}</td>
                      <td className="whitespace-nowrap">{formatDate(p.paidAt)}</td>
                      <td>{p.mode.replace("_", " ")}</td>
                      <td className="font-semibold">{formatINR(p.amount)}</td>
                      <td className="text-right">
                        <Link href={`/receipt/${p.receiptNo}`} target="_blank" className="btn btn-ghost py-1.5 text-xs">
                          Receipt
                        </Link>
                      </td>
                    </tr>
                  ))}
                </Table>
              )}
            </Section>
          );
        })}
      </div>
    </div>
  );
}
