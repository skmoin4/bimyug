import Link from "next/link";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section, Table } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { createStudent } from "../actions";

export const metadata = { title: "Students" };

export default async function StudentsPage({ searchParams }: PageProps<"/admin/students">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";

  const students = await db.student.findMany({
    where: q
      ? {
          OR: [
            { enrollmentNo: { contains: q } },
            { user: { name: { contains: q } } },
            { user: { email: { contains: q } } },
            { user: { phone: { contains: q } } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: { user: true, enrollments: { include: { batch: true } } },
    take: 200,
  });

  return (
    <>
      <PageTitle title="Students" subtitle="Every admitted student, with their batches and login." />
      <Flash params={params} />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Section>
          <form className="mb-4 flex gap-2">
            <input name="q" defaultValue={q} className="field" placeholder="Search by name, phone, email or enrollment no." />
            <button className="btn btn-ghost">Search</button>
          </form>
          {students.length === 0 ? (
            <Empty>{q ? "No student matches this search." : "No students yet. Convert an inquiry or add one here."}</Empty>
          ) : (
            <Table head={["Student", "Enrollment no.", "Batches", "Joined", "Login"]}>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>
                    <Link href={`/admin/students/${s.id}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {s.user.name}
                    </Link>
                    <span className="block text-xs text-[var(--p-muted)]">{s.user.phone ?? s.user.email}</span>
                  </td>
                  <td className="font-mono text-xs">{s.enrollmentNo}</td>
                  <td>{s.enrollments.map((e) => e.batch.name).join(", ") || "—"}</td>
                  <td className="whitespace-nowrap text-[var(--p-muted)]">{formatDate(s.createdAt)}</td>
                  <td>
                    <Badge value={s.user.active ? "ACTIVE" : "DROPPED"} label={s.user.active ? "Active" : "Blocked"} />
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Section>

        <Section title="Add student" className="self-start">
          <form action={createStudent} className="space-y-3">
            <div>
              <label className="label">Full name *</label>
              <input name="name" className="field" required />
            </div>
            <div>
              <label className="label">Login email *</label>
              <input name="email" type="email" className="field" required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" type="tel" className="field" />
            </div>
            <div>
              <label className="label">City</label>
              <input name="city" className="field" />
            </div>
            <div>
              <label className="label">Qualification</label>
              <input name="qualification" className="field" />
            </div>
            <div>
              <label className="label">Password *</label>
              <input
                name="password"
                className="field font-mono"
                defaultValue={randomBytes(5).toString("base64url")}
                minLength={6}
                required
              />
              <p className="mt-1 text-xs text-[var(--p-muted)]">Note it down to share with the student.</p>
            </div>
            <Submit className="btn btn-primary w-full">Add student</Submit>
          </form>
        </Section>
      </div>
    </>
  );
}
