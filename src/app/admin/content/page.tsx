import { db } from "@/lib/db";
import { formatBytes } from "@/lib/files";
import { formatDate } from "@/lib/site";
import { Badge, Empty, Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { addLibraryToBatch, removeContent, saveContent } from "../more-actions";

export const metadata = { title: "Content library" };

export default async function ContentLibraryPage({ searchParams }: PageProps<"/admin/content">) {
  const [items, batches] = await Promise.all([
    db.content.findMany({ where: { batchId: null }, orderBy: { createdAt: "desc" } }),
    db.batch.findMany({ where: { status: { in: ["UPCOMING", "ONGOING"] } }, orderBy: { startDate: "desc" } }),
  ]);

  return (
    <>
      <PageTitle title="Content library" subtitle="Upload study material once, then add it to any batch. Students see an item only after it is added to their batch." />
      <Flash params={await searchParams} />

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Section title={`Library (${items.length} items)`}>
          {items.length === 0 ? (
            <Empty>Nothing in the library yet. Upload your first file from the form.</Empty>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const href = item.fileKey ? `/files/${item.id}` : item.url;
                return (
                  <div key={item.id} className="rounded-2xl border border-[var(--p-line)] p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="min-w-0 flex-1">
                        {href ? (
                          <a href={href} target="_blank" rel="noreferrer" className="font-semibold hover:text-[var(--p-accent)]">
                            {item.title}
                          </a>
                        ) : (
                          <span className="font-semibold">{item.title}</span>
                        )}
                        <p className="truncate text-xs text-[var(--p-muted)]">
                          {item.fileName ? `${item.fileName} · ${formatBytes(item.fileSize)} · ` : ""}
                          {item.folder ? `${item.folder} · ` : ""}added {formatDate(item.createdAt)}
                        </p>
                      </div>
                      <Badge value={item.type} />
                      <form action={removeContent}>
                        <input type="hidden" name="id" value={item.id} />
                        <Submit className="text-xs font-semibold text-[#b81c15]" confirm="Delete this item from the library? Copies already added to batches stay.">
                          Delete
                        </Submit>
                      </form>
                    </div>
                    {batches.length > 0 && (
                      <form action={addLibraryToBatch} className="mt-3 flex flex-wrap gap-2">
                        <input type="hidden" name="contentId" value={item.id} />
                        <input type="hidden" name="returnTo" value="/admin/content" />
                        <select name="batchId" className="field max-w-xs py-1.5 text-xs" aria-label="Batch" required>
                          {batches.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <Submit className="btn btn-ghost py-1.5 text-xs">Add to batch</Submit>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </Section>

        <Section title="Upload to library" className="self-start">
          <form action={saveContent} className="space-y-3">
            <div>
              <label className="label">Title *</label>
              <input name="title" className="field" required />
            </div>
            <div>
              <label className="label">File (PDF, DOCX, PPTX, XLSX, images, ZIP, DWG; up to 25 MB)</label>
              <input name="file" type="file" className="field" accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.txt,.zip,.dwg" />
            </div>
            <div>
              <label className="label">Or paste a link</label>
              <input name="url" type="url" className="field" placeholder="https://" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Type</label>
                <select name="type" className="field" defaultValue="FILE">
                  <option value="FILE">File / auto</option>
                  <option value="VIDEO">Video link</option>
                  <option value="PDF">PDF link</option>
                  <option value="LINK">Other link</option>
                  <option value="NOTE">Text note</option>
                </select>
              </div>
              <div>
                <label className="label">Folder</label>
                <input name="folder" className="field" />
              </div>
            </div>
            <div>
              <label className="label">Note text</label>
              <textarea name="body" rows={2} className="field" />
            </div>
            <Submit className="btn btn-primary w-full">Add to library</Submit>
          </form>
        </Section>
      </div>
    </>
  );
}
