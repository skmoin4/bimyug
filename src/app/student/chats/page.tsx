import Link from "next/link";
import { Building2, UsersRound } from "lucide-react";
import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { formatDateTime } from "@/lib/site";
import { studentBatchIds } from "@/lib/student";
import { PageTitle, Section } from "@/components/panel/ui";
import { ChatThread } from "@/components/panel/Chat";
import { sendStudentMessage } from "../actions";

export const metadata = { title: "Chats" };

export default async function StudentChatsPage({ searchParams }: PageProps<"/student/chats">) {
  const { user, student } = await requireStudent();
  const query = await searchParams;
  const batchIds = await studentBatchIds(student.id);
  const batches = await db.batch.findMany({ where: { id: { in: batchIds } }, orderBy: { startDate: "desc" } });

  // Only a batch the student belongs to can be opened; anything else falls back to the institute thread.
  const requested = Number(typeof query.batch === "string" ? query.batch : 0) || 0;
  const batch = batches.find((b) => b.id === requested) ?? null;

  const messages = (
    await db.message.findMany({
      where: batch ? { batchId: batch.id } : { studentId: student.id },
      orderBy: { id: "desc" },
      take: 200,
      include: { sender: true },
    })
  ).reverse();

  const item = (on: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${on ? "bg-[var(--p-tint)] font-semibold text-[var(--p-accent)]" : "hover:bg-[#f5f7fb]"}`;

  return (
    <>
      <PageTitle title="Chats" subtitle="Ask the institute privately, or talk with your whole batch." />
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Section className="self-start">
          <nav className="space-y-1">
            <Link href="/student/chats" className={item(!batch)}>
              <Building2 size={17} className="shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block truncate">Institute</span>
                <span className="block text-[11px] font-normal text-[var(--p-muted)]">Private, only you and staff</span>
              </span>
            </Link>
            {batches.map((b) => (
              <Link key={b.id} href={`/student/chats?batch=${b.id}`} className={item(batch?.id === b.id)}>
                <UsersRound size={17} className="shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{b.name}</span>
                  <span className="block text-[11px] font-normal text-[var(--p-muted)]">Batch group</span>
                </span>
              </Link>
            ))}
          </nav>
        </Section>

        <Section title={batch ? batch.name : "Institute"}>
          <ChatThread
            action={sendStudentMessage}
            hidden={batch ? { batchId: batch.id } : {}}
            placeholder={batch ? "Message your batch…" : "Ask the institute…"}
            messages={messages.map((m) => ({
              id: m.id,
              body: m.body,
              sender: m.sender.name,
              role: m.sender.role,
              mine: m.senderId === user.id,
              at: formatDateTime(m.createdAt),
            }))}
          />
        </Section>
      </div>
    </>
  );
}
