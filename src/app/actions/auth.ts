"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";

export type LoginState = { message: string } | undefined;

let dummyHash: string | undefined;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { message: "Enter your email and password." };

  const user = await db.user.findUnique({ where: { email } });
  // Compare against a dummy hash when the user is missing so timing does not reveal which emails exist.
  const hash = user?.passwordHash ?? (dummyHash ??= await bcrypt.hash("not-a-real-password", 10));
  const valid = await bcrypt.compare(password, hash);
  if (!user || !valid || !user.active) return { message: "Incorrect email or password." };

  await createSession({ uid: user.id, role: user.role, name: user.name });
  redirect(user.role === "STUDENT" ? "/student" : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}
