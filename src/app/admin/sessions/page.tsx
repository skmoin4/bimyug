import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime, formatINR } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { updateOneOnOne } from "../more-actions";

export const metadata = { title: "1:1 Sessions" };

/** Value for an <input type="datetime-local"> in Indian Standard Time. */
const toLocalInput = (d: Date) => new Date(d.getTime() + 5.5 * 3600_000).toISOString().slice(0, 16);

export default async function SessionsPage({ searchParams }: PageProps<"/admin/sessions">) {
  const sessions = await db.oneOnOne.findMany({
    orderBy: [{ status: "asc" }, { scheduledAt: "asc" }],
    include: { student: { include: { user: true } } },
    take: 200,
  });
  const open = sessions.filter((s) => s.status === "REQUESTED" || s.status === "CONFIRMED");
  const closed = sessions.filter((s) => s.status === "COMPLETED" || s.status === "CANCELLED");
  const tone = { REQUESTED: "PENDING", CONFIRMED: "ACTIVE", COMPLETED: "COMPLETED", CANCELLED: "LOST" } as const;

  return (
    <div className="max-w-5xl">
      <PageTitle title="1:1 Sessions" subtitle="Students request a one-on-one session from their panel. Confirm the time, fee and meeting link here." />
      <Flash params={await searchParams} />

      <div className="space-y-4">
        {open.length === 0 && <Empty>No pending or upcoming 1:1 sessions.</Empty>}
        {open.map((s) => (
          <Section key={s.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-lg font-semibold tracking-[-0.01em]">{s.topic}</p>
                <p className="text-sm text-[var(--p-muted)]">
                  <Link href={`/admin/students/${s.studentId}`} className="font-semibold text-[var(--p-accent)] hover:underline">
                    {s.student.user.name}
                  </Link>{" "}
                  · {s.student.enrollmentNo} · {s.student.user.phone ?? s.student.user.email}
                </p>
                {s.note && <p className="mt-2 whitespace-pre-line rounded-xl bg-[#f6f8fb] p-3 text-sm">{s.note}</p>}
              </div>
              <span className="flex gap-2">
                <Badge value={s.paid ? "ACTIVE" : "PENDING"} label={s.paid ? "Paid" : "Unpaid"} />
                <Badge value={tone[s.status]} label={s.status.charAt(0) + s.status.slice(1).toLowerCase()} />
              </span>
            </div>

            <form action={updateOneOnOne} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input type="hidden" name="id" value={s.id} />
              <div>
                <label className="label">Date and time *</label>
                <input name="scheduledAt" type="datetime-local" className="field" defaultValue={toLocalInput(s.scheduledAt)} required />
              </div>
              <div>
                <label className="label">Duration (min)</label>
                <input name="durationMin" type="number" min={10} className="field" defaultValue={s.durationMin} />
              </div>
              <div>
                <label className="label">Fee (₹)</label>
                <input name="fee" type="number" min={0} className="field" defaultValue={s.fee} />
              </div>
              <div>
                <label className="label">Status</label>
                <select name="status" className="field" defaultValue={s.status}>
                  <option value="REQUESTED">Requested</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Meeting link (Teams / Zoom / Meet)</label>
                <input name="meetingLink" type="url" className="field" placeholder="https://" defaultValue={s.meetingLink ?? ""} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Note to student</label>
                <input name="staffNote" className="field" defaultValue={s.staffNote ?? ""} />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="paid" defaultChecked={s.paid} className="accent-[#d32118]" />
                Fee received
              </label>
              <div className="lg:col-span-3 lg:text-right">
                <Submit>Save</Submit>
              </div>
            </form>
          </Section>
        ))}

        {closed.length > 0 && (
          <Section title="History">
            <ul className="divide-y divide-[#eef1f6]">
              {closed.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span>
                    <span className="font-semibold">{s.topic}</span>
                    <span className="block text-xs text-[var(--p-muted)]">
                      {s.student.user.name} · {formatDateTime(s.scheduledAt)} · {formatINR(s.fee)} {s.paid ? "paid" : "unpaid"}
                    </span>
                  </span>
                  <Badge value={tone[s.status]} label={s.status.charAt(0) + s.status.slice(1).toLowerCase()} />
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>
    </div>
  );
}
