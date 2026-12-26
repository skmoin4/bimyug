import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, formatINR, toDateInput } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { addPayment, enrollStudent, issueCertificate, updateEnrollment, updateStudent } from "../../actions";
import { addInstallments, deleteInstallment } from "../../more-actions";
import { buildSchedule, overdueAmount, whatsappLink } from "@/lib/fees";
import { hoursAgo } from "@/lib/site";

export const metadata = { title: "Student" };

export default async function StudentPage({ params, searchParams }: PageProps<"/admin/students/[id]">) {
  const { id } = await params;
  const student = await db.student.findUnique({
    where: { id: Number(id) || 0 },
    include: {
      user: true,
      enrollments: {
        orderBy: { enrolledAt: "desc" },
        include: { batch: { include: { course: true } }, payments: { orderBy: { paidAt: "desc" } }, installments: true, certificate: true },
      },
    },
  });
  if (!student) notFound();

  const batches = await db.batch.findMany({
    where: { status: { in: ["UPCOMING", "ONGOING"] }, id: { notIn: student.enrollments.map((e) => e.batchId) } },
    orderBy: { startDate: "asc" },
    include: { course: true },
  });
  const returnTo = `/admin/students/${student.id}`;
  const now = hoursAgo(0);

  return (
    <>
      <PageTitle
        title={student.user.name}
        subtitle={`Enrollment no. ${student.enrollmentNo}`}
        back={{ href: "/admin/students", label: "Students" }}
      >
        <Link href={`/admin/students/${student.id}/report`} className="btn btn-ghost">
          Performance report
        </Link>
        <Link href={`/admin/chats?student=${student.id}`} className="btn btn-ghost">
          Message
        </Link>
        <Badge value={student.user.active ? "ACTIVE" : "DROPPED"} label={student.user.active ? "Login active" : "Login blocked"} />
      </PageTitle>
      <Flash params={await searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {student.enrollments.length === 0 && (
            <Section title="Batches">
              <Empty>Not in any batch yet. Add the student to a batch from the panel on the right.</Empty>
            </Section>
          )}

          {student.enrollments.map((e) => {
            const paid = e.payments.reduce((sum, p) => sum + p.amount, 0);
            const balance = e.totalFee - paid;
            const schedule = buildSchedule(e.installments, paid, now);
            const overdue = overdueAmount(schedule);
            const planned = e.installments.reduce((sum, i) => sum + i.amount, 0);
            const reminder = whatsappLink(
              student.user.phone,
              `Hello ${student.user.name}, this is a reminder from BIMyug. Your fee of Rs. ${overdue || Math.max(0, balance)} for ${e.batch.course.title} is ${overdue ? "overdue" : "pending"}. Please pay at the earliest. Thank you.`,
            );
            return (
              <Section
                key={e.id}
                title={e.batch.name}
                action={
                  <Link href={`/admin/batches/${e.batchId}`} className="text-xs font-semibold text-[var(--p-accent)]">
                    Open batch →
                  </Link>
                }
              >
                <p className="-mt-2 mb-4 text-xs text-[var(--p-muted)]">
                  {e.batch.course.title} · joined {formatDate(e.enrolledAt)}
                </p>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    ["Total fee", formatINR(e.totalFee)],
                    ["Paid", formatINR(paid)],
                    ["Balance", formatINR(Math.max(0, balance))],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[#f6f8fb] p-4">
                      <p className="text-xs text-[var(--p-muted)]">{label}</p>
                      <p className="font-display text-lg font-bold">{value}</p>
                    </div>
                  ))}
                </div>

                <form action={updateEnrollment} className="mt-4 flex flex-wrap items-end gap-3">
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <div>
                    <label className="label">Status</label>
                    <select name="status" className="field" defaultValue={e.status}>
                      <option value="ACTIVE">Active</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="DROPPED">Dropped</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Total fee (₹)</label>
                    <input name="totalFee" type="number" min={0} className="field w-36" defaultValue={e.totalFee} />
                  </div>
                  <Submit className="btn btn-ghost">Save</Submit>
                </form>

                <h3 className="mb-2 mt-6 text-sm font-semibold">Payments</h3>
                {e.payments.length === 0 ? (
                  <Empty>No payment recorded yet.</Empty>
                ) : (
                  <Table head={["Receipt", "Date", "Mode", "Reference", "Amount"]}>
                    {e.payments.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <Link href={`/receipt/${p.receiptNo}`} target="_blank" className="font-mono text-xs font-semibold text-[var(--p-accent)] hover:underline">
                            {p.receiptNo}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap">{formatDate(p.paidAt)}</td>
                        <td>{p.mode.replace("_", " ")}</td>
                        <td>{p.reference ?? "—"}</td>
                        <td className="font-semibold">{formatINR(p.amount)}</td>
                      </tr>
                    ))}
                  </Table>
                )}

                <h3 className="mb-2 mt-6 flex flex-wrap items-center gap-3 text-sm font-semibold">
                  Installment plan
                  {overdue > 0 && <Badge value="DROPPED" label={`${formatINR(overdue)} overdue`} />}
                  {reminder && balance > 0 && (
                    <a href={reminder} target="_blank" rel="noreferrer" className="ml-auto text-xs font-semibold text-green-700 hover:underline">
                      Send WhatsApp reminder →
                    </a>
                  )}
                </h3>
                {schedule.length === 0 ? (
                  <Empty>No installments yet. Split the fee below, or leave it as a single payment.</Empty>
                ) : (
                  <Table head={["Due date", "Amount", "Paid", "Status", ""]}>
                    {schedule.map((s) => (
                      <tr key={s.id}>
                        <td className="whitespace-nowrap">{formatDate(s.dueDate)}</td>
                        <td className="font-semibold">{formatINR(s.amount)}</td>
                        <td>{formatINR(s.paid)}</td>
                        <td>
                          <Badge value={s.status === "PAID" ? "ACTIVE" : s.status === "OVERDUE" ? "DROPPED" : "PENDING"} label={s.status === "PARTIAL" ? "Part paid" : s.status.charAt(0) + s.status.slice(1).toLowerCase()} />
                        </td>
                        <td className="text-right">
                          <form action={deleteInstallment}>
                            <input type="hidden" name="id" value={s.id} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Remove this installment?">
                              Remove
                            </Submit>
                          </form>
                        </td>
                      </tr>
                    ))}
                  </Table>
                )}
                {planned < e.totalFee && (
                  <form action={addInstallments} className="mt-3 flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-[var(--p-line)] p-4">
                    <input type="hidden" name="enrollmentId" value={e.id} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <div>
                      <label className="label">First due date *</label>
                      <input name="firstDue" type="date" className="field" required />
                    </div>
                    <div>
                      <label className="label">Split into (monthly)</label>
                      <input name="count" type="number" min={1} max={24} className="field w-28" defaultValue={3} />
                    </div>
                    <div>
                      <label className="label">Or one installment of (₹)</label>
                      <input name="single" type="number" min={1} className="field w-36" placeholder="optional" />
                    </div>
                    <Submit className="btn btn-ghost">Add to plan</Submit>
                    <span className="text-xs text-[var(--p-muted)]">Not yet planned: {formatINR(e.totalFee - planned)}</span>
                  </form>
                )}

                {balance > 0 && (
                  <form action={addPayment} className="mt-4 grid gap-3 rounded-xl border border-[var(--p-line)] p-4 sm:grid-cols-4">
                    <input type="hidden" name="enrollmentId" value={e.id} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <div>
                      <label className="label">Amount (₹) *</label>
                      <input name="amount" type="number" min={1} max={balance} className="field" required />
                    </div>
                    <div>
                      <label className="label">Mode</label>
                      <select name="mode" className="field" defaultValue="UPI">
                        <option value="CASH">Cash</option>
                        <option value="UPI">UPI</option>
                        <option value="BANK_TRANSFER">Bank transfer</option>
                        <option value="CARD">Card</option>
                        <option value="CHEQUE">Cheque</option>
                      </select>
                    </div>
                    <div>
                      <label className="label">Reference / UTR</label>
                      <input name="reference" className="field" />
                    </div>
                    <div>
                      <label className="label">Date</label>
                      <input name="paidAt" type="date" className="field" defaultValue={toDateInput(new Date())} />
                    </div>
                    <div className="sm:col-span-4">
                      <Submit>Record payment</Submit>
                    </div>
                  </form>
                )}

                <h3 className="mb-2 mt-6 text-sm font-semibold">Certificate</h3>
                {e.certificate ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-green-50 p-4 text-sm">
                    <span>
                      Issued on {formatDate(e.certificate.issuedAt)} ·{" "}
                      <span className="font-mono font-semibold">{e.certificate.certNo}</span>
                    </span>
                    <Link href={`/certificate/${e.certificate.certNo}`} target="_blank" className="btn btn-ghost py-1.5 text-xs">
                      View certificate
                    </Link>
                  </div>
                ) : (
                  <form action={issueCertificate} className="flex flex-wrap items-end gap-3">
                    <input type="hidden" name="enrollmentId" value={e.id} />
                    <input type="hidden" name="returnTo" value={returnTo} />
                    <div>
                      <label className="label">Grade (optional)</label>
                      <input name="grade" className="field w-36" placeholder="A / Distinction" />
                    </div>
                    <Submit confirm="Issue the certificate and mark this course as completed?">Issue certificate</Submit>
                  </form>
                )}
              </Section>
            );
          })}
        </div>

        <div className="space-y-6">
          <Section title="Add to batch">
            {batches.length === 0 ? (
              <Empty>No other open batch available.</Empty>
            ) : (
              <form action={enrollStudent} className="space-y-3">
                <input type="hidden" name="studentId" value={student.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <div>
                  <label className="label">Batch</label>
                  <select name="batchId" className="field" required>
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.course.title})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Total fee (₹)</label>
                  <input name="totalFee" type="number" min={0} className="field" />
                </div>
                <Submit className="btn btn-primary w-full">Add to batch</Submit>
              </form>
            )}
          </Section>

          <Section title="Profile">
            <form action={updateStudent} className="space-y-3">
              <input type="hidden" name="id" value={student.id} />
              <div>
                <label className="label">Full name *</label>
                <input name="name" className="field" defaultValue={student.user.name} required />
              </div>
              <div>
                <label className="label">Login email</label>
                <input className="field bg-[#f6f8fb]" value={student.user.email} readOnly />
              </div>
              <div>
                <label className="label">Phone</label>
                <input name="phone" type="tel" className="field" defaultValue={student.user.phone ?? ""} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Date of birth</label>
                  <input name="dob" type="date" className="field" defaultValue={toDateInput(student.dob)} />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select name="gender" className="field" defaultValue={student.gender ?? ""}>
                    <option value="">—</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">City</label>
                <input name="city" className="field" defaultValue={student.city ?? ""} />
              </div>
              <div>
                <label className="label">Qualification</label>
                <input name="qualification" className="field" defaultValue={student.qualification ?? ""} />
              </div>
              <div>
                <label className="label">Address</label>
                <textarea name="address" rows={2} className="field" defaultValue={student.address ?? ""} />
              </div>
              <div>
                <label className="label">New password</label>
                <input name="password" className="field font-mono" placeholder="Leave blank to keep the current one" minLength={6} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="active" defaultChecked={student.user.active} className="accent-[#d32118]" />
                Student can log in
              </label>
              <Submit className="btn btn-ghost w-full">Save profile</Submit>
            </form>
          </Section>
        </div>
      </div>
    </>
  );
}
