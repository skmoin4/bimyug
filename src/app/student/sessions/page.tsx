import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { formatDateTime, formatINR } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { cancelOneOnOne, requestOneOnOne } from "../actions";

export const metadata = { title: "1:1 Sessions" };

export default async function StudentSessionsPage({ searchParams }: PageProps<"/student/sessions">) {
  const { student } = await requireStudent();
  const sessions = await db.oneOnOne.findMany({ where: { studentId: student.id }, orderBy: { scheduledAt: "desc" } });
  const tone = { REQUESTED: "PENDING", CONFIRMED: "ACTIVE", COMPLETED: "COMPLETED", CANCELLED: "LOST" } as const;
  const label = { REQUESTED: "Waiting for confirmation", CONFIRMED: "Confirmed", COMPLETED: "Completed", CANCELLED: "Cancelled" } as const;

  return (
    <>
      <PageTitle title="1:1 Sessions" subtitle="Book a one-on-one session with a trainer for doubts, project review or career guidance." />
      <Flash params={await searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {sessions.length === 0 && <Empty>You have not requested a 1:1 session yet.</Empty>}
          {sessions.map((s) => (
            <Section key={s.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-semibold tracking-[-0.01em]">{s.topic}</p>
                  <p className="text-sm text-[var(--p-muted)]">
                    {formatDateTime(s.scheduledAt)} · {s.durationMin} min
                    {s.status !== "REQUESTED" ? ` · Fee ${s.fee > 0 ? formatINR(s.fee) : "free"}${s.fee > 0 ? (s.paid ? " (paid)" : " (to be paid)") : ""}` : ""}
                  </p>
                </div>
                <Badge value={tone[s.status]} label={label[s.status]} />
              </div>
              {s.staffNote && <p className="mt-3 rounded-xl bg-[#f6f8fb] p-3 text-sm">Note from institute: {s.staffNote}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {s.status === "CONFIRMED" && s.meetingLink && (
                  <a href={s.meetingLink} target="_blank" rel="noreferrer" className="btn btn-primary">
                    Join session
                  </a>
                )}
                {s.status === "REQUESTED" && (
                  <form action={cancelOneOnOne}>
                    <input type="hidden" name="id" value={s.id} />
                    <Submit className="btn btn-ghost" confirm="Cancel this request?">
                      Cancel request
                    </Submit>
                  </form>
                )}
              </div>
            </Section>
          ))}
        </div>

        <Section title="Request a session" className="self-start">
          <form action={requestOneOnOne} className="space-y-3">
            <div>
              <label className="label" htmlFor="oo-topic">
                What do you want to discuss? *
              </label>
              <input id="oo-topic" name="topic" className="field" maxLength={180} required />
            </div>
            <div>
              <label className="label" htmlFor="oo-when">
                Preferred date and time *
              </label>
              <input id="oo-when" name="scheduledAt" type="datetime-local" className="field" required />
            </div>
            <div>
              <label className="label" htmlFor="oo-note">
                Details
              </label>
              <textarea id="oo-note" name="note" rows={3} className="field" maxLength={1000} />
            </div>
            <Submit className="btn btn-primary w-full">Send request</Submit>
            <p className="text-xs text-[var(--p-muted)]">The institute confirms the final time and fee. You pay the fee at the office.</p>
          </form>
        </Section>
      </div>
    </>
  );
}
