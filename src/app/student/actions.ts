"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { TEST_GRACE_SECONDS, scoreTest, testDeadline } from "@/lib/fees";
import { requireStudent } from "@/lib/session";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function back(path: string, kind: "error" | "ok", message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${kind}=${encodeURIComponent(message)}`);
}

/** Active enrollment check: a student may only act on batches they belong to. */
async function inBatch(studentId: number, batchId: number) {
  const enrollment = await db.enrollment.findUnique({ where: { studentId_batchId: { studentId, batchId } } });
  return !!enrollment && enrollment.status !== "DROPPED";
}

/** Starts the timer. The attempt row is created here so the clock cannot be reset by reloading. */
export async function startTest(fd: FormData) {
  const { student } = await requireStudent();
  const testId = Number(str(fd, "testId")) || 0;
  const test = await db.test.findUnique({ where: { id: testId }, include: { questions: true } });
  if (!test || !test.published || !(await inBatch(student.id, test.batchId))) back("/student/tests", "error", "This test is not available.");
  const existing = await db.testAttempt.findUnique({ where: { testId_studentId: { testId, studentId: student.id } } });
  if (!existing) {
    const total = test.questions.reduce((sum, q) => sum + q.marks, 0);
    await db.testAttempt.create({ data: { testId, studentId: student.id, answers: {}, score: 0, total, startedAt: new Date(), submittedAt: null } });
  }
  revalidatePath("/student", "layout");
  redirect(`/student/tests/${testId}`);
}

export async function submitTest(fd: FormData) {
  const { student } = await requireStudent();
  const testId = Number(str(fd, "testId")) || 0;
  const test = await db.test.findUnique({ where: { id: testId }, include: { questions: true } });
  if (!test || !test.published || !(await inBatch(student.id, test.batchId))) back("/student/tests", "error", "This test is not available.");

  const attempt = await db.testAttempt.findUnique({ where: { testId_studentId: { testId, studentId: student.id } } });
  if (!attempt) back(`/student/tests/${testId}`, "error", "Start the test first.");
  if (attempt.submittedAt) back(`/student/tests/${testId}`, "error", "You have already submitted this test.");

  // Answers that arrive after the timer (plus a short grace for slow networks) are not counted.
  const deadline = testDeadline(attempt.startedAt, test.durationMin).getTime() + TEST_GRACE_SECONDS * 1000;
  const late = Date.now() > deadline;
  const answers: Record<string, number> = {};
  if (!late) {
    for (const q of test.questions) {
      const raw = fd.get(`q_${q.id}`);
      if (raw === null) continue;
      const picked = Number(raw);
      if (Number.isInteger(picked) && picked >= 0 && picked < (q.options as string[]).length) answers[q.id] = picked;
    }
  }
  const result = scoreTest(test.questions, answers, test.negativeMark);
  await db.testAttempt.update({
    where: { id: attempt.id },
    data: { answers, score: result.score, total: result.total, submittedAt: new Date() },
  });
  revalidatePath("/student", "layout");
  back(`/student/tests/${testId}`, late ? "error" : "ok", late ? "Time was over before your answers arrived, so they were not counted." : "Test submitted.");
}

/* ---------- chats ---------- */

export async function sendStudentMessage(fd: FormData) {
  const { user, student } = await requireStudent();
  const batchId = Number(str(fd, "batchId")) || null;
  const body = str(fd, "body").slice(0, 2000);
  if (!body) return;
  // Either a batch group the student belongs to, or the student's own thread with the institute.
  if (batchId) {
    if (!(await inBatch(student.id, batchId))) return;
    await db.message.create({ data: { batchId, senderId: user.id, body } });
  } else {
    await db.message.create({ data: { studentId: student.id, senderId: user.id, body } });
  }
  revalidatePath("/student/chats");
}

/* ---------- 1:1 sessions ---------- */

export async function requestOneOnOne(fd: FormData) {
  const { student } = await requireStudent();
  const topic = str(fd, "topic");
  const when = str(fd, "scheduledAt");
  const scheduledAt = when ? new Date(`${when}:00+05:30`) : null;
  if (!topic) back("/student/sessions", "error", "Tell us what you want to discuss.");
  if (!scheduledAt || Number.isNaN(scheduledAt.getTime())) back("/student/sessions", "error", "Choose your preferred date and time.");
  if (scheduledAt.getTime() < Date.now()) back("/student/sessions", "error", "Choose a time in the future.");
  const open = await db.oneOnOne.count({ where: { studentId: student.id, status: "REQUESTED" } });
  if (open >= 3) back("/student/sessions", "error", "You already have 3 requests waiting. Please wait for the institute to respond.");
  await db.oneOnOne.create({ data: { studentId: student.id, topic: topic.slice(0, 180), note: str(fd, "note").slice(0, 1000) || null, scheduledAt } });
  revalidatePath("/student/sessions");
  back("/student/sessions", "ok", "Request sent. The institute will confirm the time and fee.");
}

export async function cancelOneOnOne(fd: FormData) {
  const { student } = await requireStudent();
  const session = await db.oneOnOne.findFirst({ where: { id: Number(str(fd, "id")) || 0, studentId: student.id } });
  if (!session || session.status !== "REQUESTED") back("/student/sessions", "error", "Only a pending request can be cancelled.");
  await db.oneOnOne.update({ where: { id: session.id }, data: { status: "CANCELLED" } });
  revalidatePath("/student/sessions");
  back("/student/sessions", "ok", "Request cancelled.");
}

export async function submitAssignment(fd: FormData) {
  const { student } = await requireStudent();
  const assignmentId = Number(str(fd, "assignmentId")) || 0;
  const answer = str(fd, "answer");
  const link = str(fd, "link") || null;
  const assignment = await db.assignment.findUnique({ where: { id: assignmentId } });
  if (!assignment || !(await inBatch(student.id, assignment.batchId))) back("/student/assignments", "error", "This assignment is not available.");
  if (!answer) back("/student/assignments", "error", "Write your answer before submitting.");
  if (link && !/^https?:\/\//i.test(link)) back("/student/assignments", "error", "Link must start with http:// or https://");

  const existing = await db.submission.findUnique({
    where: { assignmentId_studentId: { assignmentId, studentId: student.id } },
  });
  if (existing?.marks != null) back("/student/assignments", "error", "This assignment is already graded and cannot be changed.");

  await db.submission.upsert({
    where: { assignmentId_studentId: { assignmentId, studentId: student.id } },
    update: { answer, link, submittedAt: new Date() },
    create: { assignmentId, studentId: student.id, answer, link },
  });
  revalidatePath("/student", "layout");
  back("/student/assignments", "ok", "Assignment submitted.");
}

export async function changePassword(fd: FormData) {
  const { user } = await requireStudent();
  const current = str(fd, "current");
  const next = str(fd, "next");
  const record = await db.user.findUnique({ where: { id: user.id } });
  if (!record || !(await bcrypt.compare(current, record.passwordHash))) back("/student/profile", "error", "Current password is incorrect.");
  if (next.length < 6) back("/student/profile", "error", "New password must be at least 6 characters.");
  if (next !== str(fd, "confirm")) back("/student/profile", "error", "New passwords do not match.");
  await db.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(next, 10) } });
  back("/student/profile", "ok", "Password changed.");
}

/** Ask to join a batch using the code shared by the institute; staff approve it from the batch page. */
export async function requestJoin(fd: FormData) {
  const { student } = await requireStudent();
  const code = str(fd, "code").toLowerCase();
  if (!code) back("/student", "error", "Enter the batch code.");
  const batch = await db.batch.findUnique({ where: { code } });
  if (!batch || batch.status === "COMPLETED") back("/student", "error", "No open batch found with this code.");
  if (await inBatch(student.id, batch.id)) back("/student", "error", "You are already in this batch.");

  const existing = await db.joinRequest.findUnique({ where: { studentId_batchId: { studentId: student.id, batchId: batch.id } } });
  if (existing?.status === "PENDING") back("/student", "error", "Your request for this batch is already pending.");
  await db.joinRequest.upsert({
    where: { studentId_batchId: { studentId: student.id, batchId: batch.id } },
    update: { status: "PENDING", createdAt: new Date() },
    create: { studentId: student.id, batchId: batch.id },
  });
  revalidatePath("/student", "layout");
  back("/student", "ok", `Request sent for ${batch.name}. You will be added once the institute approves it.`);
}
