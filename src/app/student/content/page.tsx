import { Download, ExternalLink, FileText, Link2, Paperclip, PlayCircle, StickyNote } from "lucide-react";
import { db } from "@/lib/db";
import { formatBytes } from "@/lib/files";
import { requireStudent } from "@/lib/session";
import { studentBatchIds } from "@/lib/student";
import { Empty, PageTitle, Section } from "@/components/panel/ui";

export const metadata = { title: "Study Material" };

const icons = { VIDEO: PlayCircle, PDF: FileText, LINK: Link2, NOTE: StickyNote, FILE: Paperclip };

export default async function StudentContentPage() {
  const { student } = await requireStudent();
  const batchIds = await studentBatchIds(student.id);
  const batches = await db.batch.findMany({
    where: { id: { in: batchIds } },
    include: { contents: { orderBy: [{ folder: "asc" }, { createdAt: "asc" }], include: { subject: true } } },
  });

  return (
    <>
      <PageTitle title="Study Material" subtitle="Files, videos and notes shared by your trainers, grouped by subject." />
      <div className="space-y-6">
        {batches.length === 0 && <Empty>You are not added to a batch yet.</Empty>}
        {batches.map((batch) => {
          // Group by subject first, then by folder inside each subject.
          const groups = new Map<string, typeof batch.contents>();
          for (const item of batch.contents) {
            const key = [item.subject?.name, item.folder].filter(Boolean).join(" · ") || "General";
            groups.set(key, [...(groups.get(key) ?? []), item]);
          }
          return (
            <Section key={batch.id} title={batch.name}>
              {batch.contents.length === 0 ? (
                <Empty>No material uploaded yet.</Empty>
              ) : (
                <div className="space-y-5">
                  {[...groups.entries()].map(([group, items]) => (
                    <div key={group}>
                      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--p-muted)]">{group}</p>
                      <ul className="space-y-2">
                        {items.map((item) => {
                          const Icon = icons[item.type];
                          const href = item.fileKey ? `/files/${item.id}` : item.url;
                          return (
                            <li key={item.id} className="rounded-xl border border-[var(--p-line)] p-4">
                              <div className="flex items-center gap-3">
                                <span className="bubble h-10 w-10 !rounded-xl">
                                  <Icon size={18} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block font-semibold">{item.title}</span>
                                  {item.fileName && (
                                    <span className="block truncate text-xs text-[var(--p-muted)]">
                                      {item.fileName} · {formatBytes(item.fileSize)}
                                    </span>
                                  )}
                                </span>
                                {href && (
                                  <a href={href} target="_blank" rel="noreferrer" className="btn btn-ghost py-1.5 text-xs">
                                    {item.fileKey ? (
                                      <>
                                        Open <Download size={13} />
                                      </>
                                    ) : (
                                      <>
                                        Open <ExternalLink size={13} />
                                      </>
                                    )}
                                  </a>
                                )}
                              </div>
                              {item.body && <p className="mt-3 whitespace-pre-line text-sm text-[#3b4358]">{item.body}</p>}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </Section>
          );
        })}
      </div>
    </>
  );
}
