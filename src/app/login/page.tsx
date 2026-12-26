import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage() {
  const user = await getUser();
  if (user) redirect(user.role === "STUDENT" ? "/student" : "/admin");

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-ink-950 px-5 py-12">
      <div className="blueprint-grid absolute inset-0" />
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-brand-500/25 blur-[120px]" />
      <div className="relative w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <Link href="/" aria-label="BIMyug home">
          <Image src="/bimyug-logo.png" alt="BIMyug" width={1200} height={440} priority className="h-14 w-auto" />
        </Link>
        <h1 className="mt-7 text-2xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-ink-500">Students and staff use the same login.</p>
        <LoginForm />
        <p className="mt-6 text-center text-xs text-ink-500">
          Forgot your password? Contact the institute office to reset it.
        </p>
      </div>
    </main>
  );
}
