import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { PanelShell } from "@/components/panel/PanelShell";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | BIMyug Admin" } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireStaff();
  const [newInquiries, sessionRequests] = await Promise.all([
    db.inquiry.count({ where: { status: "NEW" } }),
    db.oneOnOne.count({ where: { status: "REQUESTED" } }),
  ]);

  return (
    <PanelShell
      user={user}
      roleLabel={user.role === "ADMIN" ? "Admin" : "Staff"}
      links={[
        { href: "/admin", label: "Dashboard", icon: "dashboard" },
        { href: "/admin/inquiries", label: "Inquiries", icon: "inquiries", badge: newInquiries },
        { href: "/admin/students", label: "Students", icon: "students" },
        { href: "/admin/batches", label: "Batches", icon: "batches" },
        { href: "/admin/courses", label: "Courses", icon: "courses" },
        { href: "/admin/content", label: "Content", icon: "content" },
        { href: "/admin/sessions", label: "1:1 Sessions", icon: "sessions", badge: sessionRequests },
        { href: "/admin/chats", label: "Chats", icon: "chats" },
        { href: "/admin/fees", label: "Fees", icon: "fees" },
        { href: "/admin/certificates", label: "Certificates", icon: "certificates" },
        { href: "/admin/analytics", label: "Analytics", icon: "analytics" },
        { href: "/admin/people", label: "People", icon: "people" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
