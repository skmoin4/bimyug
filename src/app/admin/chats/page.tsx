import Link from "next/link";
import { MessagesSquare, User, UsersRound } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/session";
import { formatDateTime } from "@/lib/site";
import { Empty, PageTitle, Section } from "@/components/panel/ui";
import { ChatThread } from "@/components/panel/Chat";
import { sendStaffMessage } from "../more-actions";

export const metadata = { title: "Chats" };

export default async function AdminChatsPage({ searchParams }: PageProps<"/admin/chats">) {
  const me = await requireStaff();
  const query = await searchParams;
  const batchId = Number(typeof query.batch === "string" ? query.batch : 0) || 0;
  const studentId = Number(typeof query.student === "string" ? query.student : 0) || 0;

  const [batches, directGroups] = await Promise.all([
    db.batch.findMany({
      where: { status: { in: ["UPCOMING", "ONGOING"] } },
      orderBy: { startDate: "desc" },
      include: { _count: { select: { messages: true, enrollments: true } } },
    }),
    // Students who have a direct thread, most recently active first.
    db.message.groupBy({ by: ["studentId"], where: { studentId: { not: null } }, _max: { id: true }, orderBy: { _max: { id: "desc" } }, take: 50 }),
  ]);
  const directIds = directGroups.map((g) => g.studentId).filter((id): id is number => id !== null);
  if (studentId && !directIds.includes(studentId)) directIds.unshift(studentId);
  const directStudents = await db.student.findMany({ where: { id: { in: directIds } }, include: { user: true } });
  const directs = directIds.map((id) => directStudents.find((s) => s.id === id)).filter((s) => !!s);

  const selectedBatch = batchId ? batches.find((b) => b.id === batchId) ?? (await db.batch.findUnique({ where: { id: batchId } })) : null;
  const selectedStudent = studentId ? directs.find((s) => s.id === studentId) : null;
  const active = selectedBatch || selectedStudent;

  const messages = active
    ? (
        await db.message.findMany({
          where: selectedBatch ? { batchId: selectedBatch.id } : { studentId: selectedStudent!.id },
          orderBy: { id: "desc" },
          take: 200,
          include: { sender: true },
        })
      ).reverse()
    : [];

  const item = (on: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${on ? "bg-[var(--p-tint)] font-semibold text-[var(--p-accent)]" : "hover:bg-[#f5f7fb]"}`;

  return (
    <>
      <PageTitle title="Chats" subtitle="Batch groups reach every student in a batch. Direct chats are private between one student and the institute." />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Section className="self-start">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--p-muted)]">Batch groups</p>
          {batches.length === 0 && <p className="text-sm text-[var(--p-muted)]">No active batches.</p>}
          <nav className="space-y-1">
            {batches.map((b) => (
              <Link key={b.id} href={`/admin/chats?batch=${b.id}`} className={item(b.id === batchId)}>
                <UsersRound size={17} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">{b.name}</span>
                <span className="text-[11px] font-normal text-[var(--p-muted)]">{b._count.enrollments}</span>
              </Link>
            ))}
          </nav>

          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-[var(--p-muted)]">Direct chats</p>
          {directs.length === 0 && (
            <p className="text-sm text-[var(--p-muted)]">None yet. Open a student and press “Message” to start one.</p>
          )}
          <nav className="space-y-1">
            {directs.map((s) => (
              <Link key={s.id} href={`/admin/chats?student=${s.id}`} className={item(s.id === studentId)}>
                <User size={17} className="shrink-0" />
                <span className="min-w-0 flex-1 truncate">{s.user.name}</span>
              </Link>
            ))}
          </nav>
        </Section>

        <Section title={selectedBatch ? selectedBatch.name : selectedStudent ? selectedStudent.user.name : undefined}>
          {active ? (
            <ChatThread
              action={sendStaffMessage}
              hidden={selectedBatch ? { batchId: selectedBatch.id } : { studentId: selectedStudent!.id }}
              placeholder={selectedBatch ? "Message the whole batch…" : "Message this student…"}
              messages={messages.map((m) => ({
                id: m.id,
                body: m.body,
                sender: m.sender.name,
                role: m.sender.role,
                mine: m.senderId === me.id,
                at: formatDateTime(m.createdAt),
              }))}
            />
          ) : (
            <Empty>
              <MessagesSquare className="mx-auto mb-3 text-[#c3cad6]" size={34} />
              Choose a batch group or a student on the left to open the conversation.
            </Empty>
          )}
        </Section>
      </div>
    </>
  );
}
