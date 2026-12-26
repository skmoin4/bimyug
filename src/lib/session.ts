import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, signToken, verifyToken, type SessionPayload } from "./token";

export async function createSession(payload: SessionPayload) {
  const token = await signToken(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(SESSION_COOKIE);
}

/** The signed-in user, re-checked against the database on every request. */
export const getUser = cache(async () => {
  const payload = await verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const user = await db.user.findUnique({
    where: { id: payload.uid },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  if (!user || !user.active) return null;
  return user;
});

export async function requireStaff() {
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.role === "STUDENT") redirect("/student");
  return user;
}

export async function requireStudent() {
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect("/admin");
  const student = await db.student.findUnique({ where: { userId: user.id } });
  if (!student) redirect("/login");
  return { user, student };
}
