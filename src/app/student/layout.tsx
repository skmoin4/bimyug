import type { Metadata } from "next";
import { requireStudent } from "@/lib/session";
import { PanelShell } from "@/components/panel/PanelShell";

export const metadata: Metadata = { title: { default: "My Learning", template: "%s | BIMyug Student" } };
export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: LayoutProps<"/student">) {
  const { user } = await requireStudent();

  return (
    <PanelShell
      user={user}
      roleLabel="Student"
      links={[
        { href: "/student", label: "Dashboard", icon: "dashboard" },
        { href: "/student/classes", label: "Classes", icon: "classes" },
        { href: "/student/content", label: "Study Material", icon: "content" },
        { href: "/student/tests", label: "Tests", icon: "tests" },
        { href: "/student/assignments", label: "Assignments", icon: "assignments" },
        { href: "/student/report", label: "My Report", icon: "analytics" },
        { href: "/student/chats", label: "Chats", icon: "chats" },
        { href: "/student/sessions", label: "1:1 Sessions", icon: "sessions" },
        { href: "/student/fees", label: "Fees", icon: "fees" },
        { href: "/student/certificates", label: "Certificates", icon: "certificates" },
        { href: "/student/profile", label: "Profile", icon: "profile" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
