"use server";

import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";

/* ---------- helpers ---------- */

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const opt = (fd: FormData, key: string) => str(fd, key) || null;
const int = (fd: FormData, key: string) => {
  const n = Number.parseInt(str(fd, key), 10);
  return Number.isFinite(n) ? n : 0;
};
/** Form dates and times are entered in Indian Standard Time. */
const date = (fd: FormData, key: string) => {
  const v = str(fd, key);
  if (!v) return null;
  const d = new Date(v.length <= 10 ? `${v}T00:00:00+05:30` : `${v}:00+05:30`);
  return Number.isNaN(d.getTime()) ? null : d;
};

function back(path: string, kind: "error" | "ok", message: string): never {
  const sep = path.includes("?") ? "&" : "?";
  redirect(`${path}${sep}${kind}=${encodeURIComponent(message)}`);
}

async function nextEnrollmentNo(tx: Prisma.TransactionClient) {
  const year = new Date().getFullYear();
  const last = await tx.student.findFirst({
    where: { enrollmentNo: { startsWith: `BY${year}` } },
    orderBy: { enrollmentNo: "desc" },
  });
  const seq = last ? Number(last.enrollmentNo.slice(-4)) + 1 : 1;
  return `BY${year}${String(seq).padStart(4, "0")}`;
}

async function createStudentAccount(
  tx: Prisma.TransactionClient,
  data: { name: string; email: string; phone: string | null; password: string; city?: string | null; qualification?: string | null },
) {
  return tx.student.create({
    data: {
      enrollmentNo: await nextEnrollmentNo(tx),
      city: data.city ?? null,
      qualification: data.qualification ?? null,
      user: {
        create: {
          name: data.name,
          email: data.email.toLowerCase(),
          phone: data.phone,
          role: "STUDENT",
          passwordHash: await bcrypt.hash(data.password, 10),
        },
      },
    },
  });
}

/* ---------- inquiries ---------- */

export async function createInquiry(fd: FormData) {
  await requireStaff();
  const name = str(fd, "name");
  const phone = str(fd, "phone");
  if (!name || !phone) back("/admin/inquiries", "error", "Name and phone are required.");
  const inquiry = await db.inquiry.create({
    data: {
      name,
      phone,
      email: opt(fd, "email"),
      city: opt(fd, "city"),
      courseId: int(fd, "courseId") || null,
      source: str(fd, "source") || "Walk-in",
      message: opt(fd, "message"),
    },
  });
  redirect(`/admin/inquiries/${inquiry.id}`);
}

export async function updateInquiry(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const status = str(fd, "status") as "NEW" | "CONTACTED" | "FOLLOW_UP" | "LOST";
  if (!["NEW", "CONTACTED", "FOLLOW_UP", "LOST"].includes(status)) back(`/admin/inquiries/${id}`, "error", "Invalid status.");
  await db.inquiry.update({
    where: { id },
    data: { status, followUpAt: date(fd, "followUpAt"), courseId: int(fd, "courseId") || null },
  });
  revalidatePath("/admin", "layout");
  back(`/admin/inquiries/${id}`, "ok", "Inquiry updated.");
}

export async function addInquiryNote(fd: FormData) {
  const user = await requireStaff();
  const inquiryId = int(fd, "inquiryId");
  const body = str(fd, "body");
  if (body) await db.inquiryNote.create({ data: { inquiryId, body, authorId: user.id } });
  revalidatePath(`/admin/inquiries/${inquiryId}`);
}

export async function convertInquiry(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const path = `/admin/inquiries/${id}`;
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const batchId = int(fd, "batchId");
  if (!/^\S+@\S+\.\S+$/.test(email)) back(path, "error", "A valid email is needed for the student login.");
  if (password.length < 6) back(path, "error", "Password must be at least 6 characters.");

  const inquiry = await db.inquiry.findUnique({ where: { id } });
  if (!inquiry) back("/admin/inquiries", "error", "Inquiry not found.");
  if (inquiry.studentId) back(path, "error", "This inquiry is already converted.");
  if (await db.user.findUnique({ where: { email } })) back(path, "error", "A user with this email already exists.");

  const student = await db.$transaction(async (tx) => {
    const created = await createStudentAccount(tx, {
      name: inquiry.name,
      email,
      phone: inquiry.phone,
      password,
      city: inquiry.city,
    });
    await tx.inquiry.update({ where: { id }, data: { status: "CONVERTED", studentId: created.id, email } });
    if (batchId) {
      await tx.enrollment.create({ data: { studentId: created.id, batchId, totalFee: int(fd, "totalFee") } });
    }
    return created;
  });

  revalidatePath("/admin", "layout");
  back(`/admin/students/${student.id}`, "ok", "Admission done. Share the login email and password with the student.");
}

/* ---------- students ---------- */

export async function createStudent(fd: FormData) {
  await requireStaff();
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) back("/admin/students", "error", "Name and a valid email are required.");
  if (password.length < 6) back("/admin/students", "error", "Password must be at least 6 characters.");
  if (await db.user.findUnique({ where: { email } })) back("/admin/students", "error", "A user with this email already exists.");

  const student = await db.$transaction((tx) =>
    createStudentAccount(tx, {
      name,
      email,
      phone: opt(fd, "phone"),
      password,
      city: opt(fd, "city"),
      qualification: opt(fd, "qualification"),
    }),
  );
  revalidatePath("/admin", "layout");
  back(`/admin/students/${student.id}`, "ok", "Student added.");
}

export async function updateStudent(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const path = `/admin/students/${id}`;
  const student = await db.student.findUnique({ where: { id } });
  if (!student) back("/admin/students", "error", "Student not found.");
  const name = str(fd, "name");
  if (!name) back(path, "error", "Name is required.");

  await db.student.update({
    where: { id },
    data: {
      city: opt(fd, "city"),
      qualification: opt(fd, "qualification"),
      address: opt(fd, "address"),
      gender: opt(fd, "gender"),
      dob: date(fd, "dob"),
      user: { update: { name, phone: opt(fd, "phone"), active: fd.get("active") === "on" } },
    },
  });
  const password = str(fd, "password");
  if (password) {
    if (password.length < 6) back(path, "error", "Password must be at least 6 characters.");
    await db.user.update({ where: { id: student.userId }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  }
  revalidatePath("/admin", "layout");
  back(path, "ok", password ? "Student updated and password reset." : "Student updated.");
}

/* ---------- courses ---------- */

function parseModules(text: string) {
  // One module per line: "Module title: point one; point two"
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(":");
      const title = at === -1 ? line : line.slice(0, at);
      const rest = at === -1 ? "" : line.slice(at + 1);
      return { title: title.trim(), points: rest.split(";").map((p) => p.trim()).filter(Boolean) };
    });
}

export async function saveCourse(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const path = id ? `/admin/courses/${id}` : "/admin/courses/new";
  const title = str(fd, "title");
  const slug = (str(fd, "slug") || title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!title || !slug) back(path, "error", "Title is required.");

  const clash = await db.course.findUnique({ where: { slug } });
  if (clash && clash.id !== id) back(path, "error", "Another course already uses this URL name.");

  const data = {
    title,
    slug,
    discipline: str(fd, "discipline") || "General",
    tagline: str(fd, "tagline"),
    description: str(fd, "description"),
    duration: str(fd, "duration") || "—",
    mode: str(fd, "mode") || "—",
    eligibility: opt(fd, "eligibility"),
    fee: int(fd, "fee") || null,
    tools: str(fd, "tools").split(",").map((t) => t.trim()).filter(Boolean),
    modules: parseModules(str(fd, "modules")),
    published: fd.get("published") === "on",
    sortOrder: int(fd, "sortOrder"),
  };
  const course = id ? await db.course.update({ where: { id }, data }) : await db.course.create({ data });
  revalidatePath("/", "layout");
  back(`/admin/courses/${course.id}`, "ok", "Course saved.");
}

/* ---------- batches ---------- */

export async function createBatch(fd: FormData) {
  await requireStaff();
  const name = str(fd, "name");
  const courseId = int(fd, "courseId");
  const startDate = date(fd, "startDate");
  if (!name || !courseId || !startDate) back("/admin/batches", "error", "Name, course and start date are required.");

  let code = "";
  do code = randomBytes(4).toString("hex").slice(0, 6);
  while (await db.batch.findUnique({ where: { code } }));

  const batch = await db.batch.create({
    data: { name, code, courseId, startDate, endDate: date(fd, "endDate"), timing: opt(fd, "timing") },
  });
  revalidatePath("/admin", "layout");
  redirect(`/admin/batches/${batch.id}`);
}

export async function updateBatch(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const path = `/admin/batches/${id}?tab=settings`;
  const name = str(fd, "name");
  const startDate = date(fd, "startDate");
  const status = str(fd, "status") as "UPCOMING" | "ONGOING" | "COMPLETED";
  if (!name || !startDate || !["UPCOMING", "ONGOING", "COMPLETED"].includes(status)) back(path, "error", "Check the batch details.");
  await db.batch.update({
    where: { id },
    data: { name, startDate, endDate: date(fd, "endDate"), timing: opt(fd, "timing"), status },
  });
  revalidatePath("/admin", "layout");
  back(path, "ok", "Batch updated.");
}

export async function enrollStudent(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const studentId = int(fd, "studentId");
  const path = str(fd, "returnTo") || `/admin/batches/${batchId}?tab=students`;
  if (!batchId || !studentId) back(path, "error", "Choose a student and a batch.");
  const exists = await db.enrollment.findUnique({ where: { studentId_batchId: { studentId, batchId } } });
  if (exists) back(path, "error", "This student is already in the batch.");
  await db.enrollment.create({ data: { batchId, studentId, totalFee: int(fd, "totalFee") } });
  revalidatePath("/admin", "layout");
  back(path, "ok", "Student added to batch.");
}

export async function updateEnrollment(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const path = str(fd, "returnTo") || "/admin/students";
  const status = str(fd, "status") as "ACTIVE" | "COMPLETED" | "DROPPED";
  if (!["ACTIVE", "COMPLETED", "DROPPED"].includes(status)) back(path, "error", "Invalid status.");
  await db.enrollment.update({ where: { id }, data: { status, totalFee: int(fd, "totalFee") } });
  revalidatePath("/admin", "layout");
  back(path, "ok", "Enrollment updated.");
}

/* ---------- fees ---------- */

export async function addPayment(fd: FormData) {
  await requireStaff();
  const enrollmentId = int(fd, "enrollmentId");
  const path = str(fd, "returnTo") || "/admin/fees";
  const amount = int(fd, "amount");
  const mode = str(fd, "mode") as "CASH" | "UPI" | "BANK_TRANSFER" | "CARD" | "CHEQUE";
  if (amount <= 0) back(path, "error", "Enter the amount received.");
  if (!["CASH", "UPI", "BANK_TRANSFER", "CARD", "CHEQUE"].includes(mode)) back(path, "error", "Choose a payment mode.");

  const enrollment = await db.enrollment.findUnique({ where: { id: enrollmentId }, include: { payments: true } });
  if (!enrollment) back(path, "error", "Enrollment not found.");
  const paid = enrollment.payments.reduce((sum, p) => sum + p.amount, 0);
  if (enrollment.totalFee > 0 && paid + amount > enrollment.totalFee) {
    back(path, "error", `Amount is more than the balance due (${enrollment.totalFee - paid}).`);
  }

  await db.$transaction(async (tx) => {
    const last = await tx.payment.findFirst({ orderBy: { id: "desc" } });
    const receiptNo = `RCP${String((last?.id ?? 0) + 1).padStart(6, "0")}`;
    await tx.payment.create({
      data: {
        enrollmentId,
        amount,
        mode,
        receiptNo,
        reference: opt(fd, "reference"),
        note: opt(fd, "note"),
        paidAt: date(fd, "paidAt") ?? new Date(),
      },
    });
  });
  revalidatePath("/admin", "layout");
  back(path, "ok", "Payment recorded.");
}

/* ---------- classes & attendance ---------- */

export async function createSession(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const path = `/admin/batches/${batchId}?tab=classes`;
  const title = str(fd, "title");
  const startsAt = date(fd, "startsAt");
  const type = str(fd, "type") === "OFFLINE" ? "OFFLINE" : "LIVE";
  const meetingLink = opt(fd, "meetingLink");
  if (!title || !startsAt) back(path, "error", "Title and start time are required.");
  if (meetingLink && !/^https?:\/\//i.test(meetingLink)) back(path, "error", "Meeting link must start with http:// or https://");
  await db.classSession.create({
    data: { batchId, title, type, startsAt, durationMin: int(fd, "durationMin") || 60, meetingLink, location: opt(fd, "location") },
  });
  revalidatePath(`/admin/batches/${batchId}`);
  back(path, "ok", "Class scheduled.");
}

export async function deleteSession(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  await db.classSession.delete({ where: { id: int(fd, "id") } });
  revalidatePath(`/admin/batches/${batchId}`);
  back(`/admin/batches/${batchId}?tab=classes`, "ok", "Class deleted.");
}

export async function saveAttendance(fd: FormData) {
  await requireStaff();
  const sessionId = int(fd, "sessionId");
  const session = await db.classSession.findUnique({
    where: { id: sessionId },
    include: { batch: { include: { enrollments: true } } },
  });
  if (!session) back("/admin/batches", "error", "Class not found.");

  const rows = session.batch.enrollments
    .map((e) => ({ studentId: e.studentId, status: str(fd, `s_${e.studentId}`) }))
    .filter((r): r is { studentId: number; status: "PRESENT" | "ABSENT" | "LATE" } =>
      ["PRESENT", "ABSENT", "LATE"].includes(r.status),
    );

  await db.$transaction(
    rows.map((r) =>
      db.attendance.upsert({
        where: { sessionId_studentId: { sessionId, studentId: r.studentId } },
        update: { status: r.status },
        create: { sessionId, studentId: r.studentId, status: r.status },
      }),
    ),
  );
  revalidatePath(`/admin/batches/${session.batchId}`);
  back(`/admin/batches/${session.batchId}?tab=classes&session=${sessionId}`, "ok", "Attendance saved.");
}

/* ---------- tests ---------- */

export async function createTest(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const title = str(fd, "title");
  if (!title) back(`/admin/batches/${batchId}?tab=tests`, "error", "Test title is required.");
  const negativeMark = Math.min(10, Math.max(0, Number(str(fd, "negativeMark")) || 0));
  const test = await db.test.create({ data: { batchId, title, durationMin: int(fd, "durationMin") || 30, negativeMark } });
  redirect(`/admin/batches/${batchId}?tab=tests&test=${test.id}`);
}

export async function addQuestion(fd: FormData) {
  await requireStaff();
  const testId = int(fd, "testId");
  const test = await db.test.findUnique({ where: { id: testId }, include: { _count: { select: { attempts: true } } } });
  if (!test) back("/admin/batches", "error", "Test not found.");
  const path = `/admin/batches/${test.batchId}?tab=tests&test=${testId}`;
  if (test._count.attempts > 0) back(path, "error", "Students have already attempted this test, so questions are locked.");

  const text = str(fd, "text");
  const options = ["a", "b", "c", "d"].map((k) => str(fd, `opt_${k}`)).filter(Boolean);
  const correctIndex = int(fd, "correct");
  if (!text || options.length < 2) back(path, "error", "Enter the question and at least two options.");
  if (correctIndex < 0 || correctIndex >= options.length) back(path, "error", "Choose which option is correct.");
  await db.question.create({ data: { testId, text, options, correctIndex, marks: int(fd, "marks") || 1 } });
  revalidatePath(`/admin/batches/${test.batchId}`);
  back(path, "ok", "Question added.");
}

export async function deleteQuestion(fd: FormData) {
  await requireStaff();
  const question = await db.question.findUnique({
    where: { id: int(fd, "id") },
    include: { test: { include: { _count: { select: { attempts: true } } } } },
  });
  if (!question) back("/admin/batches", "error", "Question not found.");
  const path = `/admin/batches/${question.test.batchId}?tab=tests&test=${question.testId}`;
  if (question.test._count.attempts > 0) back(path, "error", "Students have already attempted this test, so questions are locked.");
  await db.question.delete({ where: { id: question.id } });
  revalidatePath(`/admin/batches/${question.test.batchId}`);
  back(path, "ok", "Question deleted.");
}

export async function setTestPublished(fd: FormData) {
  await requireStaff();
  const testId = int(fd, "testId");
  const publish = str(fd, "publish") === "1";
  const test = await db.test.findUnique({ where: { id: testId }, include: { _count: { select: { questions: true } } } });
  if (!test) back("/admin/batches", "error", "Test not found.");
  const path = `/admin/batches/${test.batchId}?tab=tests&test=${testId}`;
  if (publish && test._count.questions === 0) back(path, "error", "Add at least one question before publishing.");
  await db.test.update({ where: { id: testId }, data: { published: publish } });
  revalidatePath(`/admin/batches/${test.batchId}`);
  back(path, "ok", publish ? "Test published to students." : "Test hidden from students.");
}

/* ---------- assignments ---------- */

export async function createAssignment(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const path = `/admin/batches/${batchId}?tab=assignments`;
  const title = str(fd, "title");
  const description = str(fd, "description");
  if (!title || !description) back(path, "error", "Title and instructions are required.");
  await db.assignment.create({
    data: { batchId, title, description, dueAt: date(fd, "dueAt"), maxMarks: int(fd, "maxMarks") || 100 },
  });
  revalidatePath(`/admin/batches/${batchId}`);
  back(path, "ok", "Assignment created.");
}

export async function gradeSubmission(fd: FormData) {
  await requireStaff();
  const submission = await db.submission.findUnique({ where: { id: int(fd, "id") }, include: { assignment: true } });
  if (!submission) back("/admin/batches", "error", "Submission not found.");
  const path = `/admin/batches/${submission.assignment.batchId}?tab=assignments&assignment=${submission.assignmentId}`;
  const marks = int(fd, "marks");
  if (marks < 0 || marks > submission.assignment.maxMarks) {
    back(path, "error", `Marks must be between 0 and ${submission.assignment.maxMarks}.`);
  }
  await db.submission.update({ where: { id: submission.id }, data: { marks, feedback: opt(fd, "feedback") } });
  revalidatePath(`/admin/batches/${submission.assignment.batchId}`);
  back(path, "ok", "Marks saved.");
}

/* ---------- notices ---------- */

export async function createNotice(fd: FormData) {
  const user = await requireStaff();
  const batchId = int(fd, "batchId");
  const path = `/admin/batches/${batchId}?tab=notices`;
  const title = str(fd, "title");
  const body = str(fd, "body");
  if (!title || !body) back(path, "error", "Title and message are required.");
  await db.notice.create({ data: { batchId, title, body, authorId: user.id } });
  revalidatePath(`/admin/batches/${batchId}`);
  back(path, "ok", "Notice posted.");
}

export async function deleteNotice(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  await db.notice.delete({ where: { id: int(fd, "id") } });
  revalidatePath(`/admin/batches/${batchId}`);
  back(`/admin/batches/${batchId}?tab=notices`, "ok", "Notice deleted.");
}

/* ---------- certificates ---------- */

export async function issueCertificate(fd: FormData) {
  await requireStaff();
  const enrollmentId = int(fd, "enrollmentId");
  const path = str(fd, "returnTo") || "/admin/certificates";
  const enrollment = await db.enrollment.findUnique({
    where: { id: enrollmentId },
    include: { payments: true, certificate: true },
  });
  if (!enrollment) back(path, "error", "Enrollment not found.");
  if (enrollment.certificate) back(path, "error", "A certificate is already issued for this enrollment.");
  const paid = enrollment.payments.reduce((sum, p) => sum + p.amount, 0);
  if (paid < enrollment.totalFee) back(path, "error", "Fees are pending. Clear the balance before issuing the certificate.");

  const certNo = `BY-${new Date().getFullYear()}-${randomBytes(4).toString("hex").toUpperCase()}`;
  await db.$transaction([
    db.certificate.create({ data: { enrollmentId, certNo, grade: opt(fd, "grade") } }),
    db.enrollment.update({ where: { id: enrollmentId }, data: { status: "COMPLETED" } }),
  ]);
  revalidatePath("/admin", "layout");
  back(path, "ok", `Certificate ${certNo} issued.`);
}

/* ---------- live class & recordings ---------- */

const isUrl = (v: string | null) => !v || /^https?:\/\//i.test(v);

/** Starts a live class right now with the given meeting link (Teams, Zoom, Meet...). */
export async function goLive(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const path = `/admin/batches/${batchId}?tab=classes`;
  const title = str(fd, "topic");
  const meetingLink = str(fd, "liveLink");
  if (!title) back(path, "error", "Enter the topic of the class.");
  if (!/^https?:\/\//i.test(meetingLink)) back(path, "error", "Paste the meeting link (it must start with https://).");
  await db.classSession.create({
    data: { batchId, title, type: "LIVE", startsAt: new Date(), durationMin: int(fd, "durationMin") || 60, meetingLink },
  });
  revalidatePath("/admin", "layout");
  back(path, "ok", "Class is live. Students can join from their panel now.");
}

export async function updateSessionLinks(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const session = await db.classSession.findUnique({ where: { id } });
  if (!session) back("/admin/batches", "error", "Class not found.");
  const path = `/admin/batches/${session.batchId}?tab=classes`;
  const meetingLink = opt(fd, "meetingLink");
  const recordingUrl = opt(fd, "recordingUrl");
  if (!isUrl(meetingLink) || !isUrl(recordingUrl)) back(path, "error", "Links must start with http:// or https://");
  await db.classSession.update({ where: { id }, data: { meetingLink, recordingUrl } });
  revalidatePath("/admin", "layout");
  back(path, "ok", recordingUrl ? "Links saved. Students can now watch the recording." : "Links saved.");
}

/* ---------- join requests ---------- */

export async function decideJoinRequest(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const approve = str(fd, "decision") === "approve";
  const request = await db.joinRequest.findUnique({ where: { id } });
  if (!request) back("/admin/batches", "error", "Request not found.");
  const path = `/admin/batches/${request.batchId}?tab=students`;
  if (request.status !== "PENDING") back(path, "error", "This request was already handled.");

  await db.$transaction(async (tx) => {
    await tx.joinRequest.update({ where: { id }, data: { status: approve ? "APPROVED" : "REJECTED" } });
    if (approve) {
      await tx.enrollment.upsert({
        where: { studentId_batchId: { studentId: request.studentId, batchId: request.batchId } },
        update: { status: "ACTIVE" },
        create: { studentId: request.studentId, batchId: request.batchId, totalFee: int(fd, "totalFee") },
      });
    }
  });
  revalidatePath("/admin", "layout");
  back(path, "ok", approve ? "Request approved. Student added to the batch." : "Request rejected.");
}

/* ---------- staff (admin only) ---------- */

async function requireAdmin() {
  const user = await requireStaff();
  if (user.role !== "ADMIN") back("/admin", "error", "Only an admin can manage staff accounts.");
  return user;
}

export async function createStaff(fd: FormData) {
  await requireAdmin();
  const name = str(fd, "name");
  const email = str(fd, "email").toLowerCase();
  const password = str(fd, "password");
  const role = str(fd, "role") === "ADMIN" ? "ADMIN" : "STAFF";
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) back("/admin/people", "error", "Name and a valid email are required.");
  if (password.length < 8) back("/admin/people", "error", "Password must be at least 8 characters.");
  if (await db.user.findUnique({ where: { email } })) back("/admin/people", "error", "A user with this email already exists.");
  await db.user.create({ data: { name, email, phone: opt(fd, "phone"), role, passwordHash: await bcrypt.hash(password, 10) } });
  revalidatePath("/admin/people");
  back("/admin/people", "ok", "Team member added.");
}

export async function updateStaff(fd: FormData) {
  const me = await requireAdmin();
  const id = int(fd, "id");
  const target = await db.user.findUnique({ where: { id } });
  if (!target || target.role === "STUDENT") back("/admin/people", "error", "Team member not found.");
  const active = fd.get("active") === "on";
  const role = str(fd, "role") === "ADMIN" ? "ADMIN" : "STAFF";
  // An admin cannot lock themselves out or remove their own admin rights.
  if (target.id === me.id && (!active || role !== "ADMIN")) back("/admin/people", "error", "You cannot block or demote your own account.");
  const password = str(fd, "password");
  if (password && password.length < 8) back("/admin/people", "error", "Password must be at least 8 characters.");
  await db.user.update({
    where: { id },
    data: { active, role, ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {}) },
  });
  revalidatePath("/admin/people");
  back("/admin/people", "ok", password ? "Saved and password reset." : "Saved.");
}
