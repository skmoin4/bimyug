import Link from "next/link";
import type { Batch } from "@prisma/client";
import { Video } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate, formatDateTime, formatINR, toDateInput } from "@/lib/site";
import { Badge, Empty, Section, Table } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { formatBytes } from "@/lib/files";
import { addLibraryToBatch, addSubject, bulkQuestions, deleteSubject, importTest, removeContent, saveContent, updateTestSettings } from "../../more-actions";
import {
  addQuestion,
  createAssignment,
  createNotice,
  createSession,
  createTest,
  decideJoinRequest,
  goLive,
  updateSessionLinks,
  deleteNotice,
  deleteQuestion,
  deleteSession,
  enrollStudent,
  gradeSubmission,
  saveAttendance,
  setTestPublished,
  updateBatch,
} from "../../actions";

const split = "grid gap-6 xl:grid-cols-[1fr_340px]";

/* ---------- students ---------- */

export async function StudentsTab({ batchId, defaultFee }: { batchId: number; defaultFee: number | null }) {
  const [enrollments, others, sessionCount] = await Promise.all([
    db.enrollment.findMany({
      where: { batchId },
      orderBy: { enrolledAt: "asc" },
      include: { student: { include: { user: true, attendance: { where: { session: { batchId } } } } }, payments: true },
    }),
    db.student.findMany({
      where: { enrollments: { none: { batchId } }, user: { active: true } },
      orderBy: { createdAt: "desc" },
      include: { user: true },
      take: 300,
    }),
    db.classSession.count({ where: { batchId, attendance: { some: {} } } }),
  ]);
  const requests = await db.joinRequest.findMany({
    where: { batchId, status: "PENDING" },
    orderBy: { createdAt: "asc" },
    include: { student: { include: { user: true } } },
  });

  return (
    <div className={split}>
      <div className="space-y-6">
        {requests.length > 0 && (
          <Section title={`Join requests (${requests.length})`}>
            <div className="space-y-3">
              {requests.map((r) => (
                <form key={r.id} action={decideJoinRequest} className="flex flex-wrap items-end gap-3 rounded-2xl border border-[var(--p-line)] p-4">
                  <input type="hidden" name="id" value={r.id} />
                  <div className="min-w-40 flex-1">
                    <Link href={`/admin/students/${r.studentId}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {r.student.user.name}
                    </Link>
                    <p className="text-xs text-[var(--p-muted)]">
                      {r.student.enrollmentNo} · requested {formatDateTime(r.createdAt)}
                    </p>
                  </div>
                  <div>
                    <label className="label">Total fee (₹)</label>
                    <input name="totalFee" type="number" min={0} className="field w-32" defaultValue={defaultFee ?? ""} />
                  </div>
                  <button name="decision" value="approve" className="btn btn-primary">
                    Approve
                  </button>
                  <button name="decision" value="reject" className="btn btn-ghost">
                    Reject
                  </button>
                </form>
              ))}
            </div>
          </Section>
        )}
      <Section title={`Students (${enrollments.length})`}>
        {enrollments.length === 0 ? (
          <Empty>No students in this batch yet.</Empty>
        ) : (
          <Table head={["Student", "Enrollment no.", "Attendance", "Fee paid", "Status"]}>
            {enrollments.map((e) => {
              const paid = e.payments.reduce((sum, p) => sum + p.amount, 0);
              const attended = e.student.attendance.filter((a) => a.status !== "ABSENT").length;
              return (
                <tr key={e.id}>
                  <td>
                    <Link href={`/admin/students/${e.studentId}`} className="font-semibold hover:text-[var(--p-accent)]">
                      {e.student.user.name}
                    </Link>
                    <span className="block text-xs text-[var(--p-muted)]">{e.student.user.phone ?? e.student.user.email}</span>
                  </td>
                  <td className="font-mono text-xs">{e.student.enrollmentNo}</td>
                  <td>{sessionCount ? `${attended}/${sessionCount}` : "—"}</td>
                  <td>
                    {formatINR(paid)} <span className="text-xs text-[var(--p-muted)]">of {formatINR(e.totalFee)}</span>
                  </td>
                  <td>
                    <Badge value={e.status} />
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Section>
      </div>

      <Section title="Add student" className="self-start">
        {others.length === 0 ? (
          <Empty>
            No student available to add.{" "}
            <Link href="/admin/students" className="font-semibold text-[var(--p-accent)]">
              Create a student
            </Link>
          </Empty>
        ) : (
          <form action={enrollStudent} className="space-y-3">
            <input type="hidden" name="batchId" value={batchId} />
            <div>
              <label className="label">Student</label>
              <select name="studentId" className="field" required>
                {others.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.user.name} ({s.enrollmentNo})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Total fee (₹)</label>
              <input name="totalFee" type="number" min={0} className="field" defaultValue={defaultFee ?? ""} />
            </div>
            <Submit className="btn btn-primary w-full">Add to batch</Submit>
          </form>
        )}
      </Section>
    </div>
  );
}

/* ---------- classes & attendance ---------- */

export async function ClassesTab({ batchId, sessionId }: { batchId: number; sessionId: number }) {
  const [sessions, enrollments] = await Promise.all([
    db.classSession.findMany({ where: { batchId }, orderBy: { startsAt: "desc" }, include: { attendance: true } }),
    db.enrollment.findMany({
      where: { batchId, status: { not: "DROPPED" } },
      include: { student: { include: { user: true } } },
      orderBy: { enrolledAt: "asc" },
    }),
  ]);
  const selected = sessions.find((s) => s.id === sessionId);

  return (
    <div className={split}>
      <div className="space-y-6">
        <section className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-4 bg-gradient-to-r from-[#fdeceb] to-white p-5 sm:p-6">
            <span className="bubble relative h-12 w-12 bg-white">
              <Video size={22} />
              <span className="live-dot absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-white bg-[#ff3d2e]" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold tracking-[-0.01em]">Go Live</h2>
              <p className="text-sm text-[var(--p-muted)]">
                Create the meeting in Teams, Zoom or Google Meet, paste its link here, and students get a Join button instantly.
              </p>
            </div>
          </div>
          <form action={goLive} className="grid gap-3 p-5 sm:grid-cols-[1.2fr_1.6fr_auto] sm:items-end sm:p-6">
            <input type="hidden" name="batchId" value={batchId} />
            <div>
              <label className="label">Topic *</label>
              <input name="topic" className="field" placeholder="Today's topic" required />
            </div>
            <div>
              <label className="label">Meeting link *</label>
              <input name="liveLink" type="url" className="field" placeholder="https://teams.microsoft.com/…" required />
            </div>
            <Submit>Start class now</Submit>
          </form>
        </section>

        {selected && (
          <Section title={`Attendance: ${selected.title}`}>
            <p className="-mt-2 mb-4 text-xs text-[var(--p-muted)]">{formatDateTime(selected.startsAt)}</p>
            {enrollments.length === 0 ? (
              <Empty>Add students to the batch to mark attendance.</Empty>
            ) : (
              <form action={saveAttendance}>
                <input type="hidden" name="sessionId" value={selected.id} />
                <div className="divide-y divide-line">
                  {enrollments.map((e) => {
                    const current = selected.attendance.find((a) => a.studentId === e.studentId)?.status ?? "PRESENT";
                    return (
                      <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <span className="text-sm font-semibold">
                          {e.student.user.name}
                          <span className="ml-2 font-mono text-xs font-normal text-[var(--p-muted)]">{e.student.enrollmentNo}</span>
                        </span>
                        <span className="flex gap-4 text-sm">
                          {(["PRESENT", "LATE", "ABSENT"] as const).map((status) => (
                            <label key={status} className="flex items-center gap-1.5 capitalize">
                              <input
                                type="radio"
                                name={`s_${e.studentId}`}
                                value={status}
                                defaultChecked={current === status}
                                className="accent-[#d32118]"
                              />
                              {status.toLowerCase()}
                            </label>
                          ))}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4">
                  <Submit>Save attendance</Submit>
                </div>
              </form>
            )}
          </Section>
        )}

        <Section title="Classes">
          {sessions.length === 0 ? (
            <Empty>No class scheduled yet.</Empty>
          ) : (
            <Table head={["Class", "Starts", "Type", "Attendance", ""]}>
              {sessions.map((s) => {
                const present = s.attendance.filter((a) => a.status !== "ABSENT").length;
                return (
                  <tr key={s.id}>
                    <td>
                      <span className="font-semibold">{s.title}</span>
                      <span className="block text-xs text-[var(--p-muted)]">
                        {s.durationMin} min
                        {s.type === "OFFLINE" && s.location ? ` · ${s.location}` : ""}
                      </span>
                      <span className="flex flex-wrap gap-x-3">
                        {s.meetingLink && (
                          <a href={s.meetingLink} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[var(--p-accent)]">
                            Open meeting
                          </a>
                        )}
                        {s.recordingUrl && (
                          <a href={s.recordingUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-green-700">
                            ▶ Recording
                          </a>
                        )}
                      </span>
                      <details className="mt-1">
                        <summary className="cursor-pointer text-xs font-medium text-[var(--p-muted)] hover:text-[var(--p-ink)]">
                          {s.recordingUrl ? "Edit links" : "Add recording / edit link"}
                        </summary>
                        <form action={updateSessionLinks} className="mt-2 grid w-72 gap-2">
                          <input type="hidden" name="id" value={s.id} />
                          <input name="meetingLink" type="url" className="field" placeholder="Meeting link" defaultValue={s.meetingLink ?? ""} aria-label="Meeting link" />
                          <input name="recordingUrl" type="url" className="field" placeholder="Recording link (OneDrive, Stream…)" defaultValue={s.recordingUrl ?? ""} aria-label="Recording link" />
                          <Submit className="btn btn-ghost py-1.5 text-xs">Save links</Submit>
                        </form>
                      </details>
                    </td>
                    <td className="whitespace-nowrap">{formatDateTime(s.startsAt)}</td>
                    <td>
                      <Badge value={s.type} />
                    </td>
                    <td>{s.attendance.length ? `${present}/${s.attendance.length} present` : "Not marked"}</td>
                    <td>
                      <span className="flex items-center justify-end gap-2">
                        <Link href={`/admin/batches/${batchId}?tab=classes&session=${s.id}`} className="btn btn-ghost py-1.5 text-xs">
                          Mark
                        </Link>
                        <form action={deleteSession}>
                          <input type="hidden" name="id" value={s.id} />
                          <input type="hidden" name="batchId" value={batchId} />
                          <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Delete this class and its attendance?">
                            Delete
                          </Submit>
                        </form>
                      </span>
                    </td>
                  </tr>
                );
              })}
            </Table>
          )}
        </Section>
      </div>

      <Section title="Schedule class" className="self-start">
        <form action={createSession} className="space-y-3">
          <input type="hidden" name="batchId" value={batchId} />
          <div>
            <label className="label">Topic *</label>
            <input name="title" className="field" required />
          </div>
          <div>
            <label className="label">Type</label>
            <select name="type" className="field" defaultValue="LIVE">
              <option value="LIVE">Live (online)</option>
              <option value="OFFLINE">Offline (classroom)</option>
            </select>
          </div>
          <div>
            <label className="label">Date and time *</label>
            <input name="startsAt" type="datetime-local" className="field" required />
          </div>
          <div>
            <label className="label">Duration (minutes)</label>
            <input name="durationMin" type="number" min={10} className="field" defaultValue={60} />
          </div>
          <div>
            <label className="label">Meeting link (Teams / Zoom / Meet)</label>
            <input name="meetingLink" type="url" className="field" placeholder="https://" />
          </div>
          <div>
            <label className="label">Classroom / location</label>
            <input name="location" className="field" />
          </div>
          <Submit className="btn btn-primary w-full">Schedule</Submit>
        </form>
      </Section>
    </div>
  );
}

/* ---------- content ---------- */

export async function ContentTab({ batchId }: { batchId: number }) {
  const [contents, subjects, library] = await Promise.all([
    db.content.findMany({ where: { batchId }, orderBy: [{ subjectId: "asc" }, { folder: "asc" }, { createdAt: "asc" }], include: { subject: true } }),
    db.subject.findMany({ where: { batchId }, orderBy: { name: "asc" } }),
    db.content.findMany({ where: { batchId: null }, orderBy: { createdAt: "desc" }, take: 200 }),
  ]);

  return (
    <div className={split}>
      <Section title={`Content (${contents.length} items)`}>
        {contents.length === 0 ? (
          <Empty>No content yet. Upload files, paste video links or write notes for this batch.</Empty>
        ) : (
          <Table head={["Title", "Subject", "Folder", "Type", "Added", ""]}>
            {contents.map((c) => {
              const href = c.fileKey ? `/files/${c.id}` : c.url;
              return (
                <tr key={c.id}>
                  <td>
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer" className="font-semibold hover:text-[var(--p-accent)]">
                        {c.title}
                      </a>
                    ) : (
                      <span className="font-semibold">{c.title}</span>
                    )}
                    {c.fileName && (
                      <span className="block max-w-xs truncate text-xs text-[var(--p-muted)]">
                        {c.fileName} · {formatBytes(c.fileSize)}
                      </span>
                    )}
                    {c.body && <span className="block max-w-md truncate text-xs text-[var(--p-muted)]">{c.body}</span>}
                  </td>
                  <td>{c.subject?.name ?? "—"}</td>
                  <td>{c.folder ?? "—"}</td>
                  <td>
                    <Badge value={c.type} />
                  </td>
                  <td className="whitespace-nowrap text-[var(--p-muted)]">{formatDate(c.createdAt)}</td>
                  <td className="text-right">
                    <form action={removeContent}>
                      <input type="hidden" name="id" value={c.id} />
                      <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Delete this content item?">
                        Delete
                      </Submit>
                    </form>
                  </td>
                </tr>
              );
            })}
          </Table>
        )}
      </Section>

      <div className="space-y-6 self-start">
        <Section title="Add content">
          <form action={saveContent} className="space-y-3">
            <input type="hidden" name="batchId" value={batchId} />
            <div>
              <label className="label">Title *</label>
              <input name="title" className="field" required />
            </div>
            <div>
              <label className="label">Upload file (PDF, DOCX, PPTX, XLSX, images, ZIP, DWG; up to 25 MB)</label>
              <input name="file" type="file" className="field" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip,.dwg" />
            </div>
            <div>
              <label className="label">Or paste a link (YouTube, OneDrive…)</label>
              <input name="url" type="url" className="field" placeholder="https://" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Type</label>
                <select name="type" className="field" defaultValue="FILE">
                  <option value="FILE">File / auto</option>
                  <option value="VIDEO">Video link</option>
                  <option value="PDF">PDF link</option>
                  <option value="LINK">Other link</option>
                  <option value="NOTE">Text note</option>
                </select>
              </div>
              <div>
                <label className="label">Subject</label>
                <select name="subjectId" className="field" defaultValue="">
                  <option value="">None</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label">Folder / module</label>
              <input name="folder" className="field" placeholder="Module 1" />
            </div>
            <div>
              <label className="label">Note text</label>
              <textarea name="body" rows={2} className="field" />
            </div>
            <Submit className="btn btn-primary w-full">Add content</Submit>
          </form>
        </Section>

        <Section title="Add from library">
          {library.length === 0 ? (
            <Empty>
              The library is empty.{" "}
              <Link href="/admin/content" className="font-semibold text-[var(--p-accent)]">
                Open Content library
              </Link>
            </Empty>
          ) : (
            <form action={addLibraryToBatch} className="space-y-3">
              <input type="hidden" name="batchId" value={batchId} />
              <select name="contentId" className="field" required aria-label="Library item">
                {library.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
              <Submit className="btn btn-ghost w-full">Add to this batch</Submit>
            </form>
          )}
        </Section>
      </div>
    </div>
  );
}

/* ---------- tests ---------- */

export async function TestsTab({ batchId, testId }: { batchId: number; testId: number }) {
  const tests = await db.test.findMany({
    where: { batchId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { questions: true, attempts: true } } },
  });
  const selected = testId
    ? await db.test.findFirst({
        where: { id: testId, batchId },
        include: {
          questions: { orderBy: { id: "asc" } },
          attempts: { orderBy: { score: "desc" }, include: { student: { include: { user: true } } } },
        },
      })
    : null;
  const [subjects, importable] = await Promise.all([
    db.subject.findMany({ where: { batchId }, orderBy: { name: "asc" } }),
    db.test.findMany({
      where: { batchId: { not: batchId }, questions: { some: {} } },
      orderBy: { createdAt: "desc" },
      take: 100,
      include: { batch: true, _count: { select: { questions: true } } },
    }),
  ]);
  const locked = !!selected && selected.attempts.length > 0;

  return (
    <div className={split}>
      <div className="space-y-6">
        {selected && (
          <Section
            title={selected.title}
            action={
              <form action={setTestPublished}>
                <input type="hidden" name="testId" value={selected.id} />
                <input type="hidden" name="publish" value={selected.published ? "0" : "1"} />
                <Submit className={selected.published ? "btn btn-ghost py-1.5 text-xs" : "btn btn-primary py-1.5 text-xs"}>
                  {selected.published ? "Unpublish" : "Publish to students"}
                </Submit>
              </form>
            }
          >
            <p className="-mt-2 mb-4 text-xs text-[var(--p-muted)]">
              {selected.durationMin} minutes · {selected.questions.length} questions ·{" "}
              {selected.questions.reduce((sum, q) => sum + q.marks, 0)} marks
              {selected.negativeMark > 0 ? ` · −${selected.negativeMark} per wrong answer` : " · no negative marking"}
            </p>

            <form action={updateTestSettings} className="mb-5 flex flex-wrap items-end gap-3 rounded-xl bg-[#f6f8fb] p-4">
              <input type="hidden" name="testId" value={selected.id} />
              <div>
                <label className="label">Timer (minutes)</label>
                <input name="durationMin" type="number" min={1} className="field w-28" defaultValue={selected.durationMin} disabled={locked} />
              </div>
              <div>
                <label className="label">Negative marks per wrong answer</label>
                <input name="negativeMark" type="number" min={0} max={10} step={0.25} className="field w-32" defaultValue={selected.negativeMark} disabled={locked} />
              </div>
              <div>
                <label className="label">Subject</label>
                <select name="subjectId" className="field" defaultValue={selected.subjectId ?? ""}>
                  <option value="">None</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              {locked && (
                <>
                  <input type="hidden" name="durationMin" value={selected.durationMin} />
                  <input type="hidden" name="negativeMark" value={selected.negativeMark} />
                </>
              )}
              <Submit className="btn btn-ghost">Save settings</Submit>
              {locked && <span className="text-xs text-[var(--p-muted)]">Timer and marking are locked after the first attempt.</span>}
            </form>

            <ol className="space-y-3">
              {selected.questions.map((q, i) => (
                <li key={q.id} className="rounded-xl border border-[var(--p-line)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold">
                      {i + 1}. {q.text} <span className="font-normal text-[var(--p-muted)]">({q.marks} mark{q.marks > 1 ? "s" : ""})</span>
                    </p>
                    <form action={deleteQuestion}>
                      <input type="hidden" name="id" value={q.id} />
                      <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Delete this question?">
                        Delete
                      </Submit>
                    </form>
                  </div>
                  <ul className="mt-2 grid gap-1.5 text-sm sm:grid-cols-2">
                    {(q.options as string[]).map((option, oi) => (
                      <li
                        key={oi}
                        className={`rounded-lg px-3 py-1.5 ${oi === q.correctIndex ? "bg-green-50 font-semibold text-green-800" : "bg-[#f6f8fb]"}`}
                      >
                        {String.fromCharCode(65 + oi)}. {option}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>

            <form action={addQuestion} className="mt-5 grid gap-3 rounded-xl border border-dashed border-[var(--p-line)] p-4 sm:grid-cols-2">
              <input type="hidden" name="testId" value={selected.id} />
              <div className="sm:col-span-2">
                <label className="label">New question *</label>
                <textarea name="text" rows={2} className="field" required />
              </div>
              {["a", "b", "c", "d"].map((k, i) => (
                <div key={k}>
                  <label className="label">
                    Option {k.toUpperCase()}
                    {i < 2 ? " *" : ""}
                  </label>
                  <input name={`opt_${k}`} className="field" required={i < 2} />
                </div>
              ))}
              <div>
                <label className="label">Correct option</label>
                <select name="correct" className="field" defaultValue="0">
                  {["A", "B", "C", "D"].map((k, i) => (
                    <option key={k} value={i}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Marks</label>
                <input name="marks" type="number" min={1} className="field" defaultValue={1} />
              </div>
              <div className="sm:col-span-2">
                <Submit>Add question</Submit>
              </div>
            </form>

            <details className="mt-4 rounded-xl border border-dashed border-[var(--p-line)] p-4">
              <summary className="cursor-pointer text-sm font-semibold">Add many questions at once</summary>
              <form action={bulkQuestions} className="mt-3 space-y-3">
                <input type="hidden" name="testId" value={selected.id} />
                <p className="text-xs text-[var(--p-muted)]">
                  One question per line: <span className="font-mono">Question | Option A | Option B | Option C | Option D | Correct letter | Marks</span>
                </p>
                <textarea name="bulk" rows={6} className="field font-mono text-xs" placeholder="Unit of illuminance? | Lux | Watt | Volt | Ohm | A | 2" required />
                <Submit className="btn btn-ghost">Add questions</Submit>
              </form>
            </details>

            <h3 className="mb-2 mt-6 text-sm font-semibold">Results ({selected.attempts.length})</h3>
            {selected.attempts.length === 0 ? (
              <Empty>No student has attempted this test yet.</Empty>
            ) : (
              <Table head={["Student", "Score", "Submitted"]}>
                {selected.attempts.map((a) => (
                  <tr key={a.id}>
                    <td className="font-semibold">{a.student.user.name}</td>
                    <td>{a.submittedAt ? `${a.score}/${a.total}` : "—"}</td>
                    <td className="whitespace-nowrap text-[var(--p-muted)]">{a.submittedAt ? formatDateTime(a.submittedAt) : "In progress"}</td>
                  </tr>
                ))}
              </Table>
            )}
          </Section>
        )}

        <Section title="Tests">
          {tests.length === 0 ? (
            <Empty>No tests yet.</Empty>
          ) : (
            <Table head={["Test", "Questions", "Attempts", "Status", ""]}>
              {tests.map((t) => (
                <tr key={t.id}>
                  <td className="font-semibold">{t.title}</td>
                  <td>{t._count.questions}</td>
                  <td>{t._count.attempts}</td>
                  <td>
                    <Badge value={t.published ? "ACTIVE" : "LOST"} label={t.published ? "Published" : "Draft"} />
                  </td>
                  <td className="text-right">
                    <Link href={`/admin/batches/${batchId}?tab=tests&test=${t.id}`} className="btn btn-ghost py-1.5 text-xs">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Section>
      </div>

      <div className="space-y-6 self-start">
        <Section title="Create test">
          <form action={createTest} className="space-y-3">
            <input type="hidden" name="batchId" value={batchId} />
            <div>
              <label className="label">Test title *</label>
              <input name="title" className="field" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Timer (minutes)</label>
                <input name="durationMin" type="number" min={1} className="field" defaultValue={30} />
              </div>
              <div>
                <label className="label">Negative marks</label>
                <input name="negativeMark" type="number" min={0} max={10} step={0.25} className="field" defaultValue={0} />
              </div>
            </div>
            <Submit className="btn btn-primary w-full">Create and add questions</Submit>
          </form>
        </Section>

        <Section title="Import test">
          {importable.length === 0 ? (
            <Empty>No tests in other batches to import yet.</Empty>
          ) : (
            <form action={importTest} className="space-y-3">
              <input type="hidden" name="batchId" value={batchId} />
              <select name="sourceTestId" className="field" required aria-label="Test to import">
                {importable.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} · {t._count.questions} Q · {t.batch.name}
                  </option>
                ))}
              </select>
              <Submit className="btn btn-ghost w-full">Import as draft</Submit>
            </form>
          )}
        </Section>
      </div>
    </div>
  );
}

/* ---------- assignments ---------- */

export async function AssignmentsTab({ batchId, assignmentId }: { batchId: number; assignmentId: number }) {
  const assignments = await db.assignment.findMany({
    where: { batchId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { submissions: true } } },
  });
  const selected = assignmentId
    ? await db.assignment.findFirst({
        where: { id: assignmentId, batchId },
        include: { submissions: { orderBy: { submittedAt: "desc" }, include: { student: { include: { user: true } } } } },
      })
    : null;

  return (
    <div className={split}>
      <div className="space-y-6">
        {selected && (
          <Section title={`Submissions: ${selected.title}`}>
            <p className="-mt-2 mb-4 whitespace-pre-line text-sm text-[#3b4358]">{selected.description}</p>
            {selected.submissions.length === 0 ? (
              <Empty>No submissions yet.</Empty>
            ) : (
              <div className="space-y-3">
                {selected.submissions.map((s) => (
                  <div key={s.id} className="rounded-xl border border-[var(--p-line)] p-4">
                    <p className="text-sm font-semibold">
                      {s.student.user.name}
                      <span className="ml-2 text-xs font-normal text-[var(--p-muted)]">{formatDateTime(s.submittedAt)}</span>
                    </p>
                    <p className="mt-2 whitespace-pre-line text-sm text-[#3b4358]">{s.answer}</p>
                    {s.link && (
                      <a href={s.link} target="_blank" rel="noreferrer" className="mt-1 block break-all text-xs font-semibold text-[var(--p-accent)]">
                        {s.link}
                      </a>
                    )}
                    <form action={gradeSubmission} className="mt-3 flex flex-wrap items-end gap-3">
                      <input type="hidden" name="id" value={s.id} />
                      <div>
                        <label className="label">Marks (of {selected.maxMarks})</label>
                        <input
                          name="marks"
                          type="number"
                          min={0}
                          max={selected.maxMarks}
                          className="field w-28"
                          defaultValue={s.marks ?? ""}
                          required
                        />
                      </div>
                      <div className="min-w-48 flex-1">
                        <label className="label">Feedback</label>
                        <input name="feedback" className="field" defaultValue={s.feedback ?? ""} />
                      </div>
                      <Submit className="btn btn-ghost">Save</Submit>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </Section>
        )}

        <Section title="Assignments">
          {assignments.length === 0 ? (
            <Empty>No assignments yet.</Empty>
          ) : (
            <Table head={["Assignment", "Due", "Max marks", "Submissions", ""]}>
              {assignments.map((a) => (
                <tr key={a.id}>
                  <td className="font-semibold">{a.title}</td>
                  <td className="whitespace-nowrap">{formatDate(a.dueAt)}</td>
                  <td>{a.maxMarks}</td>
                  <td>{a._count.submissions}</td>
                  <td className="text-right">
                    <Link
                      href={`/admin/batches/${batchId}?tab=assignments&assignment=${a.id}`}
                      className="btn btn-ghost py-1.5 text-xs"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </Table>
          )}
        </Section>
      </div>

      <Section title="Create assignment" className="self-start">
        <form action={createAssignment} className="space-y-3">
          <input type="hidden" name="batchId" value={batchId} />
          <div>
            <label className="label">Title *</label>
            <input name="title" className="field" required />
          </div>
          <div>
            <label className="label">Instructions *</label>
            <textarea name="description" rows={4} className="field" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Due date</label>
              <input name="dueAt" type="date" className="field" />
            </div>
            <div>
              <label className="label">Max marks</label>
              <input name="maxMarks" type="number" min={1} className="field" defaultValue={100} />
            </div>
          </div>
          <Submit className="btn btn-primary w-full">Create assignment</Submit>
        </form>
      </Section>
    </div>
  );
}

/* ---------- notices ---------- */

export async function NoticesTab({ batchId }: { batchId: number }) {
  const notices = await db.notice.findMany({ where: { batchId }, orderBy: { createdAt: "desc" }, include: { author: true } });

  return (
    <div className={split}>
      <Section title="Notice board">
        {notices.length === 0 ? (
          <Empty>No notices posted.</Empty>
        ) : (
          <div className="space-y-3">
            {notices.map((n) => (
              <div key={n.id} className="rounded-xl border border-[var(--p-line)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-semibold">{n.title}</p>
                  <form action={deleteNotice}>
                    <input type="hidden" name="id" value={n.id} />
                    <input type="hidden" name="batchId" value={batchId} />
                    <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Delete this notice?">
                      Delete
                    </Submit>
                  </form>
                </div>
                <p className="mt-1.5 whitespace-pre-line text-sm text-[#3b4358]">{n.body}</p>
                <p className="mt-2 text-xs text-[var(--p-muted)]">
                  {n.author?.name ?? "Staff"} · {formatDateTime(n.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Post a notice" className="self-start">
        <form action={createNotice} className="space-y-3">
          <input type="hidden" name="batchId" value={batchId} />
          <div>
            <label className="label">Title *</label>
            <input name="title" className="field" required />
          </div>
          <div>
            <label className="label">Message *</label>
            <textarea name="body" rows={4} className="field" required />
          </div>
          <Submit className="btn btn-primary w-full">Post notice</Submit>
        </form>
      </Section>
    </div>
  );
}

/* ---------- settings ---------- */

export async function SettingsTab({ batch }: { batch: Batch }) {
  const subjects = await db.subject.findMany({
    where: { batchId: batch.id },
    orderBy: { name: "asc" },
    include: { _count: { select: { contents: true, tests: true } } },
  });

  return (
    <div className="grid max-w-5xl gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Section title="Subjects" className="lg:order-2 lg:self-start">
        <p className="-mt-2 mb-4 text-xs text-[var(--p-muted)]">Subjects group this batch&apos;s content and tests for students.</p>
        <form action={addSubject} className="flex gap-2">
          <input type="hidden" name="batchId" value={batch.id} />
          <input name="name" className="field" placeholder="e.g. Lighting Design" aria-label="Subject name" required />
          <Submit>+ Add</Submit>
        </form>
        <ul className="mt-4 space-y-2">
          {subjects.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-[var(--p-line)] px-3.5 py-2.5 text-sm">
              <span>
                <span className="font-semibold">{s.name}</span>
                <span className="ml-2 text-xs text-[var(--p-muted)]">
                  {s._count.contents} content · {s._count.tests} tests
                </span>
              </span>
              <form action={deleteSubject}>
                <input type="hidden" name="id" value={s.id} />
                <input type="hidden" name="batchId" value={batch.id} />
                <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Remove this subject? Its content and tests stay, without the subject label.">
                  Remove
                </Submit>
              </form>
            </li>
          ))}
        </ul>
      </Section>

    <Section title="Batch settings">
      <form action={updateBatch} className="grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="id" value={batch.id} />
        <div className="sm:col-span-2">
          <label className="label">Batch name *</label>
          <input name="name" className="field" defaultValue={batch.name} required />
        </div>
        <div>
          <label className="label">Start date *</label>
          <input name="startDate" type="date" className="field" defaultValue={toDateInput(batch.startDate)} required />
        </div>
        <div>
          <label className="label">End date</label>
          <input name="endDate" type="date" className="field" defaultValue={toDateInput(batch.endDate)} />
        </div>
        <div>
          <label className="label">Timing</label>
          <input name="timing" className="field" defaultValue={batch.timing ?? ""} />
        </div>
        <div>
          <label className="label">Status</label>
          <select name="status" className="field" defaultValue={batch.status}>
            <option value="UPCOMING">Upcoming</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <Submit>Save changes</Submit>
        </div>
      </form>
    </Section>
    </div>
  );
}
