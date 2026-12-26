import Link from "next/link";
import { notFound } from "next/navigation";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { addInquiryNote, convertInquiry, updateInquiry } from "../../actions";

export const metadata = { title: "Inquiry" };

export default async function InquiryPage({ params, searchParams }: PageProps<"/admin/inquiries/[id]">) {
  const { id } = await params;
  const inquiry = await db.inquiry.findUnique({
    where: { id: Number(id) || 0 },
    include: { course: true, student: true, notes: { orderBy: { createdAt: "desc" }, include: { author: true } } },
  });
  if (!inquiry) notFound();

  const [courses, batches] = await Promise.all([
    db.course.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } }),
    db.batch.findMany({
      where: { status: { in: ["UPCOMING", "ONGOING"] } },
      orderBy: { startDate: "asc" },
      include: { course: true },
    }),
  ]);
  const converted = inquiry.status === "CONVERTED";
  const followUp = inquiry.followUpAt
    ? new Date(inquiry.followUpAt.getTime() + 5.5 * 3600_000).toISOString().slice(0, 10)
    : "";
  const suggestedPassword = randomBytes(5).toString("base64url");

  const facts = [
    ["Phone", inquiry.phone],
    ["Email", inquiry.email ?? "—"],
    ["City", inquiry.city ?? "—"],
    ["Course", inquiry.course?.title ?? "Not decided"],
    ["Source", inquiry.source],
    ["Received", formatDateTime(inquiry.createdAt)],
  ];

  return (
    <>
      <PageTitle title={inquiry.name} back={{ href: "/admin/inquiries", label: "Inquiries" }}>
        <Badge value={inquiry.status} />
      </PageTitle>
      <Flash params={await searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Section title="Details">
            <dl className="grid gap-4 sm:grid-cols-3">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-medium text-[var(--p-muted)]">{label}</dt>
                  <dd className="mt-0.5 break-words text-sm font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {inquiry.message && (
              <p className="mt-5 whitespace-pre-line rounded-xl bg-[#f6f8fb] p-4 text-sm text-[#3b4358]">{inquiry.message}</p>
            )}
          </Section>

          <Section title="Follow-up notes">
            <form action={addInquiryNote} className="flex gap-2">
              <input type="hidden" name="inquiryId" value={inquiry.id} />
              <input name="body" className="field" placeholder="What was discussed on the call?" required />
              <Submit>Add</Submit>
            </form>
            <div className="mt-4 space-y-3">
              {inquiry.notes.length === 0 ? (
                <Empty>No notes yet.</Empty>
              ) : (
                inquiry.notes.map((note) => (
                  <div key={note.id} className="rounded-xl border border-[var(--p-line)] p-3.5">
                    <p className="whitespace-pre-line text-sm">{note.body}</p>
                    <p className="mt-1.5 text-xs text-[var(--p-muted)]">
                      {note.author?.name ?? "Staff"} · {formatDateTime(note.createdAt)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          {converted ? (
            <Section title="Admission done">
              <p className="text-sm text-[#3b4358]">This inquiry has been converted to a student.</p>
              {inquiry.student && (
                <Link href={`/admin/students/${inquiry.student.id}`} className="btn btn-primary mt-4 w-full">
                  Open student ({inquiry.student.enrollmentNo})
                </Link>
              )}
            </Section>
          ) : (
            <>
              <Section title="Status">
                <form action={updateInquiry} className="space-y-3">
                  <input type="hidden" name="id" value={inquiry.id} />
                  <div>
                    <label className="label">Status</label>
                    <select name="status" className="field" defaultValue={inquiry.status}>
                      <option value="NEW">New</option>
                      <option value="CONTACTED">Contacted</option>
                      <option value="FOLLOW_UP">Follow-up</option>
                      <option value="LOST">Lost</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Next follow-up date</label>
                    <input name="followUpAt" type="date" className="field" defaultValue={followUp} />
                  </div>
                  <div>
                    <label className="label">Course</label>
                    <select name="courseId" className="field" defaultValue={inquiry.courseId ?? ""}>
                      <option value="">Not decided</option>
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Submit className="btn btn-ghost w-full">Save</Submit>
                </form>
              </Section>

              <Section title="Convert to admission">
                <p className="mb-3 text-xs text-[var(--p-muted)]">
                  Creates the student login. Note the password and share it with the student; it is not shown again.
                </p>
                <form action={convertInquiry} className="space-y-3">
                  <input type="hidden" name="id" value={inquiry.id} />
                  <div>
                    <label className="label">Login email *</label>
                    <input name="email" type="email" className="field" defaultValue={inquiry.email ?? ""} required />
                  </div>
                  <div>
                    <label className="label">Password *</label>
                    <input name="password" className="field font-mono" defaultValue={suggestedPassword} minLength={6} required />
                  </div>
                  <div>
                    <label className="label">Batch</label>
                    <select name="batchId" className="field" defaultValue="">
                      <option value="">Assign later</option>
                      {batches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.course.title})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label">Total fee (₹)</label>
                    <input name="totalFee" type="number" min={0} className="field" defaultValue={inquiry.course?.fee ?? ""} />
                  </div>
                  <Submit className="btn btn-primary w-full">Confirm admission</Submit>
                </form>
              </Section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
