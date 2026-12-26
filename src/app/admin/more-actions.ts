"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { deleteUpload, saveUpload } from "@/lib/files";
import { back, date, int, isHttpUrl, opt, str } from "@/lib/form";
import { requireStaff } from "@/lib/session";

/* ---------- subjects ---------- */

export async function addSubject(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const path = `/admin/batches/${batchId}?tab=settings`;
  const name = str(fd, "name");
  if (!name) back(path, "error", "Enter the subject name.");
  if (await db.subject.findUnique({ where: { batchId_name: { batchId, name } } })) back(path, "error", "This subject already exists in the batch.");
  await db.subject.create({ data: { batchId, name } });
  revalidatePath(`/admin/batches/${batchId}`);
  back(path, "ok", "Subject added.");
}

export async function deleteSubject(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  // Content and tests keep existing; they only lose the subject label.
  await db.subject.delete({ where: { id: int(fd, "id") } });
  revalidatePath(`/admin/batches/${batchId}`);
  back(`/admin/batches/${batchId}?tab=settings`, "ok", "Subject removed.");
}

/* ---------- content: uploads, links, notes; per batch or central library ---------- */

export async function saveContent(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId") || null;
  const path = batchId ? `/admin/batches/${batchId}?tab=content` : "/admin/content";
  const title = str(fd, "title");
  const url = opt(fd, "url");
  const body = opt(fd, "body");
  const file = fd.get("file");
  const hasFile = file instanceof File && file.size > 0;
  let type = str(fd, "type") as "VIDEO" | "PDF" | "LINK" | "NOTE" | "FILE";

  if (!title) back(path, "error", "Title is required.");
  if (!["VIDEO", "PDF", "LINK", "NOTE", "FILE"].includes(type)) back(path, "error", "Choose the content type.");
  if (!isHttpUrl(url)) back(path, "error", "Link must start with http:// or https://");
  if (!hasFile && !url && !body) back(path, "error", "Upload a file, paste a link or write a note.");

  let upload: { fileKey: string; fileName: string; fileSize: number } | null = null;
  if (hasFile) {
    const saved = await saveUpload(file);
    if (!saved.ok) back(path, "error", saved.error);
    upload = { fileKey: saved.fileKey, fileName: saved.fileName, fileSize: saved.fileSize };
    type = saved.fileName.toLowerCase().endsWith(".pdf") ? "PDF" : "FILE";
  } else if (type === "FILE") {
    type = url ? "LINK" : "NOTE";
  }

  const subjectId = int(fd, "subjectId");
  const subject = subjectId && batchId ? await db.subject.findFirst({ where: { id: subjectId, batchId } }) : null;
  await db.content.create({
    data: { batchId, title, type, url, body, folder: opt(fd, "folder"), subjectId: subject?.id ?? null, ...(upload ?? {}) },
  });
  revalidatePath(path.split("?")[0]);
  back(path, "ok", upload ? "File uploaded." : "Content added.");
}

export async function removeContent(fd: FormData) {
  await requireStaff();
  const content = await db.content.findUnique({ where: { id: int(fd, "id") } });
  if (!content) back("/admin/content", "error", "Content not found.");
  const path = content.batchId ? `/admin/batches/${content.batchId}?tab=content` : "/admin/content";
  await db.content.delete({ where: { id: content.id } });
  // A library file can be shared by several batches; remove it from disk only with its last reference.
  if (content.fileKey && (await db.content.count({ where: { fileKey: content.fileKey } })) === 0) await deleteUpload(content.fileKey);
  revalidatePath(path.split("?")[0]);
  back(path, "ok", "Content deleted.");
}

export async function addLibraryToBatch(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const returnTo = str(fd, "returnTo") || `/admin/batches/${batchId}?tab=content`;
  const item = await db.content.findFirst({ where: { id: int(fd, "contentId"), batchId: null } });
  const batch = await db.batch.findUnique({ where: { id: batchId } });
  if (!item || !batch) back(returnTo, "error", "Choose a library item and a batch.");
  await db.content.create({
    data: {
      batchId,
      title: item.title,
      type: item.type,
      url: item.url,
      body: item.body,
      folder: item.folder,
      fileKey: item.fileKey,
      fileName: item.fileName,
      fileSize: item.fileSize,
    },
  });
  revalidatePath(`/admin/batches/${batchId}`);
  back(returnTo, "ok", `Added “${item.title}” to ${batch.name}.`);
}

/* ---------- tests: settings, import, bulk questions ---------- */

export async function updateTestSettings(fd: FormData) {
  await requireStaff();
  const test = await db.test.findUnique({ where: { id: int(fd, "testId") }, include: { _count: { select: { attempts: true } } } });
  if (!test) back("/admin/batches", "error", "Test not found.");
  const path = `/admin/batches/${test.batchId}?tab=tests&test=${test.id}`;
  const negativeMark = Number(str(fd, "negativeMark")) || 0;
  const durationMin = int(fd, "durationMin");
  if (negativeMark < 0 || negativeMark > 10) back(path, "error", "Negative marking must be between 0 and 10.");
  if (durationMin < 1) back(path, "error", "Duration must be at least 1 minute.");
  if (test._count.attempts > 0 && (negativeMark !== test.negativeMark || durationMin !== test.durationMin)) {
    back(path, "error", "Students have already attempted this test, so its timer and marking are locked.");
  }
  const subjectId = int(fd, "subjectId");
  const subject = subjectId ? await db.subject.findFirst({ where: { id: subjectId, batchId: test.batchId } }) : null;
  await db.test.update({ where: { id: test.id }, data: { negativeMark, durationMin, subjectId: subject?.id ?? null } });
  revalidatePath(`/admin/batches/${test.batchId}`);
  back(path, "ok", "Test settings saved.");
}

export async function importTest(fd: FormData) {
  await requireStaff();
  const batchId = int(fd, "batchId");
  const path = `/admin/batches/${batchId}?tab=tests`;
  const source = await db.test.findUnique({ where: { id: int(fd, "sourceTestId") }, include: { questions: { orderBy: { id: "asc" } } } });
  if (!source) back(path, "error", "Choose a test to import.");
  const copy = await db.test.create({
    data: {
      batchId,
      title: source.title,
      durationMin: source.durationMin,
      negativeMark: source.negativeMark,
      questions: {
        create: source.questions.map((q) => ({
          text: q.text,
          options: q.options as string[],
          correctIndex: q.correctIndex,
          marks: q.marks,
        })),
      },
    },
  });
  redirect(`/admin/batches/${batchId}?tab=tests&test=${copy.id}&ok=${encodeURIComponent("Test imported as a draft. Review it, then publish.")}`);
}

/** One question per line:  Question | Option A | Option B | Option C | Option D | Correct letter | Marks */
export async function bulkQuestions(fd: FormData) {
  await requireStaff();
  const test = await db.test.findUnique({ where: { id: int(fd, "testId") }, include: { _count: { select: { attempts: true } } } });
  if (!test) back("/admin/batches", "error", "Test not found.");
  const path = `/admin/batches/${test.batchId}?tab=tests&test=${test.id}`;
  if (test._count.attempts > 0) back(path, "error", "Students have already attempted this test, so questions are locked.");

  const rows: { text: string; options: string[]; correctIndex: number; marks: number }[] = [];
  const lines = str(fd, "bulk").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const [i, line] of lines.entries()) {
    const parts = line.split("|").map((p) => p.trim());
    const last = parts[parts.length - 1];
    const marks = /^\d+$/.test(last) && parts.length >= 5 ? Number(parts.pop()) : 1;
    const letter = (parts.pop() ?? "").toUpperCase();
    const [text, ...options] = parts;
    const correctIndex = letter.charCodeAt(0) - 65;
    const clean = options.filter(Boolean);
    if (!text || clean.length < 2 || clean.length > 4 || letter.length !== 1 || correctIndex < 0 || correctIndex >= clean.length) {
      back(path, "error", `Line ${i + 1} is not in the right format: Question | A | B | C | D | Correct letter | Marks`);
    }
    rows.push({ text, options: clean, correctIndex, marks: Math.max(1, marks) });
  }
  if (rows.length === 0) back(path, "error", "Paste at least one question.");
  await db.question.createMany({ data: rows.map((r) => ({ ...r, testId: test.id })) });
  revalidatePath(`/admin/batches/${test.batchId}`);
  back(path, "ok", `${rows.length} question${rows.length > 1 ? "s" : ""} added.`);
}

/* ---------- fee installments ---------- */

export async function addInstallments(fd: FormData) {
  await requireStaff();
  const enrollmentId = int(fd, "enrollmentId");
  const path = str(fd, "returnTo") || "/admin/fees";
  const enrollment = await db.enrollment.findUnique({ where: { id: enrollmentId }, include: { installments: true } });
  if (!enrollment) back(path, "error", "Enrollment not found.");
  const firstDue = date(fd, "firstDue");
  const count = Math.min(24, Math.max(1, int(fd, "count") || 1));
  if (!firstDue) back(path, "error", "Choose the first due date.");

  const planned = enrollment.installments.reduce((sum, i) => sum + i.amount, 0);
  const remaining = enrollment.totalFee - planned;
  const amount = int(fd, "single");
  // With an amount, one installment of that size is added; without, the unplanned fee is split equally.
  const total = amount > 0 ? amount : remaining;
  if (total <= 0) back(path, "error", "The whole fee is already covered by installments.");
  if (planned + total > enrollment.totalFee) back(path, "error", `Installments cannot exceed the total fee. Unplanned amount: ${remaining}.`);

  const n = amount > 0 ? 1 : count;
  const each = Math.floor(total / n);
  const rows = Array.from({ length: n }, (_, i) => {
    const due = new Date(firstDue);
    due.setMonth(due.getMonth() + i);
    return { enrollmentId, dueDate: due, amount: i === n - 1 ? total - each * (n - 1) : each };
  });
  await db.installment.createMany({ data: rows });
  revalidatePath("/admin", "layout");
  back(path, "ok", n > 1 ? `${n} monthly installments created.` : "Installment added.");
}

export async function deleteInstallment(fd: FormData) {
  await requireStaff();
  const path = str(fd, "returnTo") || "/admin/fees";
  await db.installment.delete({ where: { id: int(fd, "id") } });
  revalidatePath("/admin", "layout");
  back(path, "ok", "Installment removed.");
}

/* ---------- chats ---------- */

export async function sendStaffMessage(fd: FormData) {
  const user = await requireStaff();
  const batchId = int(fd, "batchId") || null;
  const studentId = int(fd, "studentId") || null;
  const body = str(fd, "body").slice(0, 2000);
  // A message goes to exactly one thread.
  if (!body || (batchId === null) === (studentId === null)) return;
  if (batchId && !(await db.batch.findUnique({ where: { id: batchId } }))) return;
  if (studentId && !(await db.student.findUnique({ where: { id: studentId } }))) return;
  await db.message.create({ data: { batchId, studentId, senderId: user.id, body } });
  revalidatePath("/admin/chats");
}

/* ---------- 1:1 sessions ---------- */

export async function updateOneOnOne(fd: FormData) {
  await requireStaff();
  const id = int(fd, "id");
  const status = str(fd, "status") as "REQUESTED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  const scheduledAt = date(fd, "scheduledAt");
  const meetingLink = opt(fd, "meetingLink");
  if (!["REQUESTED", "CONFIRMED", "COMPLETED", "CANCELLED"].includes(status)) back("/admin/sessions", "error", "Invalid status.");
  if (!scheduledAt) back("/admin/sessions", "error", "Choose the date and time.");
  if (!isHttpUrl(meetingLink)) back("/admin/sessions", "error", "Meeting link must start with http:// or https://");
  if (status === "CONFIRMED" && !meetingLink) back("/admin/sessions", "error", "Add the meeting link before confirming the session.");
  await db.oneOnOne.update({
    where: { id },
    data: {
      status,
      scheduledAt,
      meetingLink,
      durationMin: int(fd, "durationMin") || 30,
      fee: Math.max(0, int(fd, "fee")),
      paid: fd.get("paid") === "on",
      staffNote: opt(fd, "staffNote"),
    },
  });
  revalidatePath("/admin/sessions");
  back("/admin/sessions", "ok", "Session updated.");
}
