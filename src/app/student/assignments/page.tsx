import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { studentBatchIds } from "@/lib/student";
import { formatDate, formatDateTime } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { submitAssignment } from "../actions";

export const metadata = { title: "Assignments" };

export default async function StudentAssignmentsPage({ searchParams }: PageProps<"/student/assignments">) {
  const { student } = await requireStudent();
  const batchIds = await studentBatchIds(student.id);
  const assignments = await db.assignment.findMany({
    where: { batchId: { in: batchIds } },
    orderBy: { createdAt: "desc" },
    include: { batch: true, submissions: { where: { studentId: student.id } } },
  });

  return (
    <div className="max-w-3xl">
      <PageTitle title="Assignments" subtitle="Submit your work here. You can edit a submission until it is graded." />
      <Flash params={await searchParams} />
      <div className="space-y-5">
        {assignments.length === 0 && <Empty>No assignments yet.</Empty>}
        {assignments.map((a) => {
          const sub = a.submissions[0];
          const graded = sub?.marks != null;
          return (
            <Section
              key={a.id}
              title={a.title}
              action={
                graded ? (
                  <Badge value="CONVERTED" label={`${sub.marks}/${a.maxMarks} marks`} />
                ) : sub ? (
                  <Badge value="CONTACTED" label="Submitted" />
                ) : (
                  <Badge value="NEW" label="Pending" />
                )
              }
            >
              <p className="-mt-2 text-xs text-[var(--p-muted)]">
                {a.batch.name} · due {formatDate(a.dueAt)} · {a.maxMarks} marks
              </p>
              <p className="mt-3 whitespace-pre-line text-sm text-[#3b4358]">{a.description}</p>

              {graded ? (
                <div className="mt-4 rounded-xl bg-[#f6f8fb] p-4 text-sm">
                  <p className="whitespace-pre-line">{sub.answer}</p>
                  {sub.feedback && (
                    <p className="mt-3 border-t border-[var(--p-line)] pt-3">
                      <span className="font-semibold">Trainer feedback:</span> {sub.feedback}
                    </p>
                  )}
                </div>
              ) : (
                <form action={submitAssignment} className="mt-4 space-y-3">
                  <input type="hidden" name="assignmentId" value={a.id} />
                  <div>
                    <label className="label">Your answer *</label>
                    <textarea name="answer" rows={4} className="field" defaultValue={sub?.answer ?? ""} required />
                  </div>
                  <div>
                    <label className="label">File link (Google Drive etc.)</label>
                    <input name="link" type="url" className="field" defaultValue={sub?.link ?? ""} placeholder="https://" />
                  </div>
                  <div className="flex items-center gap-3">
                    <Submit>{sub ? "Update submission" : "Submit"}</Submit>
                    {sub && <span className="text-xs text-[var(--p-muted)]">Last submitted {formatDateTime(sub.submittedAt)}</span>}
                  </div>
                </form>
              )}
            </Section>
          );
        })}
      </div>
    </div>
  );
}
