import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardCheck, FolderOpen, Megaphone, NotebookPen, School, Settings2, UserPlus, Video } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate, hoursAgo } from "@/lib/site";
import { ActionTile, Badge, BigTile, Detail, Flash, PageTitle } from "@/components/panel/ui";
import {
  AssignmentsTab,
  ClassesTab,
  ContentTab,
  NoticesTab,
  SettingsTab,
  StudentsTab,
  TestsTab,
} from "./tabs";

export const metadata = { title: "Batch" };

const tabs = ["overview", "students", "classes", "content", "tests", "assignments", "notices", "settings"] as const;
type Tab = (typeof tabs)[number];

export default async function BatchPage({ params, searchParams }: PageProps<"/admin/batches/[id]">) {
  const { id } = await params;
  const query = await searchParams;
  const batch = await db.batch.findUnique({
    where: { id: Number(id) || 0 },
    include: {
      course: true,
      _count: {
        select: { enrollments: true, sessions: true, contents: true, tests: true, assignments: true, notices: true },
      },
    },
  });
  if (!batch) notFound();

  const tab: Tab = tabs.find((t) => t === query.tab) ?? "overview";
  const base = `/admin/batches/${batch.id}`;
  const num = (key: string) => Number(typeof query[key] === "string" ? query[key] : 0) || 0;

  const [pendingRequests, liveNow, publishedTests] =
    tab === "overview"
      ? await Promise.all([
          db.joinRequest.count({ where: { batchId: batch.id, status: "PENDING" } }),
          // A live class counts as "on now" from its start until three hours later.
          db.classSession.findFirst({
            where: { batchId: batch.id, type: "LIVE", startsAt: { lte: new Date(), gte: hoursAgo(3) } },
            orderBy: { startsAt: "desc" },
          }),
          db.test.count({ where: { batchId: batch.id, published: true } }),
        ])
      : [0, null, 0];

  return (
    <>
      <PageTitle title={batch.name} back={{ href: "/admin/batches", label: "Batches" }}>
        <Badge value={batch.status} />
      </PageTitle>
      <Flash params={query} />

      <nav className="mb-6 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-[var(--p-shadow)]">
        {tabs.map((t) => (
          <Link
            key={t}
            href={t === "overview" ? base : `${base}?tab=${t}`}
            className={`whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold capitalize transition-colors ${
              tab === t ? "bg-[var(--p-tint)] text-[var(--p-accent)]" : "text-[var(--p-muted)] hover:bg-[#f5f7fb] hover:text-[var(--p-ink)]"
            }`}
          >
            {t}
          </Link>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              <BigTile
                icon={FolderOpen}
                label="Content"
                value={
                  <>
                    {batch._count.contents} <span className="text-base font-semibold">items</span>
                  </>
                }
                href={`${base}?tab=content`}
              />
              <BigTile
                icon={Video}
                label="Live Class"
                value={liveNow ? "Live now" : "Go Live"}
                href={`${base}?tab=classes`}
                live={!!liveNow}
              />
            </div>

            <dl className="card grid gap-x-10 px-6 pb-2 pt-1 md:grid-cols-2">
              <Detail label="Batch Name">{batch.name}</Detail>
              <Detail label="Batch Start Date">{formatDate(batch.startDate)}</Detail>
              <Detail label="Batch Code">
                <span className="font-mono text-[var(--p-ink)]">{batch.code}</span>
                <span className="ml-2 text-xs">Share this code so students can request to join.</span>
              </Detail>
              <Detail label="Course">
                <Link href={`/admin/courses/${batch.courseId}`} className="font-medium text-[var(--p-accent)] hover:underline">
                  {batch.course.title}
                </Link>
              </Detail>
              <Detail
                label="Students Enrolled"
                action={
                  <Link href={`${base}?tab=students`} className="text-sm font-medium text-[var(--p-accent)]">
                    View all →
                  </Link>
                }
              >
                {batch._count.enrollments}
              </Detail>
              <Detail label="Students Join Requests">
                {pendingRequests > 0 ? (
                  <Link href={`${base}?tab=students`} className="font-semibold text-[var(--p-accent)]">
                    {pendingRequests} pending · Review →
                  </Link>
                ) : (
                  "No Requests"
                )}
              </Detail>
              <Detail label="Tests Added">
                {batch._count.tests > 0 ? (
                  `${batch._count.tests} (${publishedTests} published)`
                ) : (
                  <Link href={`${base}?tab=tests`} className="font-medium text-[var(--p-accent)]">
                    Create Test
                  </Link>
                )}
              </Detail>
              <Detail label="Timing">
                {batch.timing ?? "—"}
                {batch.endDate ? ` · ends ${formatDate(batch.endDate)}` : ""}
              </Detail>
            </dl>
          </div>

          <aside className="card space-y-3 self-start p-5">
            <ActionTile
              icon={UserPlus}
              title="Add Students"
              hint={`${batch._count.enrollments} Students`}
              href={`${base}?tab=students`}
              badge={pendingRequests}
            />
            <ActionTile icon={ClipboardCheck} title="Test" hint={batch._count.tests ? `${batch._count.tests} tests` : "Create Test"} href={`${base}?tab=tests`} />
            <ActionTile icon={School} title="Classes" hint={batch._count.sessions ? `${batch._count.sessions} scheduled` : "Create Class"} href={`${base}?tab=classes`} />
            <ActionTile
              icon={NotebookPen}
              title="Assignment"
              hint={batch._count.assignments ? `${batch._count.assignments} assignments` : "Create assignment"}
              href={`${base}?tab=assignments`}
            />
            <ActionTile icon={Megaphone} title="Notice Board" hint={batch._count.notices ? `${batch._count.notices} notices` : "Create a Notice"} href={`${base}?tab=notices`} />
            <ActionTile icon={Settings2} title="Batch Settings" hint="Name, dates, timing, status" href={`${base}?tab=settings`} />
          </aside>
        </div>
      )}
      {tab === "students" && <StudentsTab batchId={batch.id} defaultFee={batch.course.fee} />}
      {tab === "classes" && <ClassesTab batchId={batch.id} sessionId={num("session")} />}
      {tab === "content" && <ContentTab batchId={batch.id} />}
      {tab === "tests" && <TestsTab batchId={batch.id} testId={num("test")} />}
      {tab === "assignments" && <AssignmentsTab batchId={batch.id} assignmentId={num("assignment")} />}
      {tab === "notices" && <NoticesTab batchId={batch.id} />}
      {tab === "settings" && <SettingsTab batch={batch} />}
    </>
  );
}
