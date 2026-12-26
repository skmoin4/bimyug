import Link from "next/link";
import type { InquiryStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { createInquiry } from "../actions";

export const metadata = { title: "Inquiries" };

const statuses: InquiryStatus[] = ["NEW", "CONTACTED", "FOLLOW_UP", "CONVERTED", "LOST"];

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const params = await searchParams;
  const status = statuses.find((s) => s === params.status);

  const [inquiries, counts, courses] = await Promise.all([
    db.inquiry.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: "desc" },
      include: { course: true },
      take: 200,
    }),
    db.inquiry.groupBy({ by: ["status"], _count: true }),
    db.course.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, title: true } }),
  ]);
  const countOf = (s: InquiryStatus) => counts.find((c) => c.status === s)?._count ?? 0;
  const total = counts.reduce((sum, c) => sum + c._count, 0);

  return (
    <>
      <PageTitle title="Inquiries" subtitle="Leads from the website form and walk-ins. Follow up and convert them to admissions." />
      <Flash params={params} />

      <div className="mb-5 flex flex-wrap gap-2">
        <Link href="/admin/inquiries" className={`btn ${!status ? "btn-primary" : "btn-ghost"} py-1.5 text-xs`}>
          All ({total})
        </Link>
        {statuses.map((s) => (
          <Link
            key={s}
            href={`/admin/inquiries?status=${s}`}
            className={`btn ${status === s ? "btn-primary" : "btn-ghost"} py-1.5 text-xs`}
          >
            {s.replace("_", " ")} ({countOf(s)})
          </Link>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Section>
          {inquiries.length === 0 ? (
            <Empty>No inquiries in this list.</Empty>
          ) : (
            <Table head={["Name", "Course", "Source", "Received", "Follow-up", "Status"]}>
              {inquiries.map((q) => (
                <tr key={q.id}>
                  <td>
                    <Link href={`/admin/inquiries/${q.id}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {q.name}
                    </Link>
                    <span className="block text-xs text-[var(--p-muted)]">{q.phone}</span>
                  </td>
                  <td>{q.course?.title ?? "—"}</td>
                  <td>{q.source}</td>
                  <td className="whitespace-nowrap text-[var(--p-muted)]">{formatDateTime(q.createdAt)}</td>
                  <td className="whitespace-nowrap text-[var(--p-muted)]">{formatDate(q.followUpAt)}</td>
                  <td>
                    <Badge value={q.status} />
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Section>

        <Section title="Add inquiry" className="self-start">
          <form action={createInquiry} className="space-y-3">
            <div>
              <label className="label">Name *</label>
              <input name="name" className="field" required />
            </div>
            <div>
              <label className="label">Phone *</label>
              <input name="phone" type="tel" className="field" required />
            </div>
            <div>
              <label className="label">Email</label>
              <input name="email" type="email" className="field" />
            </div>
            <div>
              <label className="label">City</label>
              <input name="city" className="field" />
            </div>
            <div>
              <label className="label">Course</label>
              <select name="courseId" className="field" defaultValue="">
                <option value="">Not decided</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Source</label>
              <select name="source" className="field" defaultValue="Walk-in">
                {["Walk-in", "Phone call", "Reference", "Instagram", "WhatsApp", "Other"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Note</label>
              <textarea name="message" rows={2} className="field" />
            </div>
            <Submit className="btn btn-primary w-full">Add inquiry</Submit>
          </form>
        </Section>
      </div>
    </>
  );
}
