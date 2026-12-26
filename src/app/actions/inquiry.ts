"use server";

import { z } from "zod";
import { db } from "@/lib/db";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ]{10,15}$/, "Enter a valid phone number"),
  email: z.union([z.literal(""), z.email("Enter a valid email")]),
  city: z.string().trim().max(80),
  courseId: z.string(),
  message: z.string().trim().max(1000),
});

export type InquiryState = { ok: boolean; message: string; errors?: Record<string, string> } | undefined;

export async function submitInquiry(_prev: InquiryState, formData: FormData): Promise<InquiryState> {
  // Honeypot: real visitors never fill this hidden field.
  if (formData.get("website")) return { ok: true, message: "Thank you. Our team will call you shortly." };

  const parsed = schema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    email: formData.get("email") ?? "",
    city: formData.get("city") ?? "",
    courseId: formData.get("courseId") ?? "",
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) errors[String(issue.path[0])] ??= issue.message;
    return { ok: false, message: "Please correct the highlighted fields.", errors };
  }

  const { name, phone, email, city, courseId, message } = parsed.data;
  const course = courseId ? await db.course.findUnique({ where: { id: Number(courseId) || 0 } }) : null;

  await db.inquiry.create({
    data: {
      name,
      phone,
      email: email || null,
      city: city || null,
      courseId: course?.id ?? null,
      message: message || null,
      source: "Website",
    },
  });

  return { ok: true, message: "Thank you. Our team will call you shortly." };
}
