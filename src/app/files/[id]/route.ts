import { db } from "@/lib/db";
import { readUpload } from "@/lib/files";
import { getUser } from "@/lib/session";

/** Serves an uploaded study file to staff, or to a student who belongs to the file's batch. */
export async function GET(_request: Request, { params }: RouteContext<"/files/[id]">) {
  const { id } = await params;
  const user = await getUser();
  if (!user) return new Response("Sign in to open this file.", { status: 401 });

  const content = await db.content.findUnique({ where: { id: Number(id) || 0 } });
  if (!content?.fileKey) return new Response("File not found.", { status: 404 });

  if (user.role === "STUDENT") {
    // Library items (no batch) are for staff only until they are added to a batch.
    const enrolled = content.batchId
      ? await db.enrollment.findFirst({
          where: { batchId: content.batchId, status: { not: "DROPPED" }, student: { userId: user.id } },
        })
      : null;
    if (!enrolled) return new Response("File not found.", { status: 404 });
  }

  const file = await readUpload(content.fileKey);
  if (!file) return new Response("File not found.", { status: 404 });

  const name = encodeURIComponent(content.fileName ?? "file");
  return new Response(new Uint8Array(file.data), {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `${file.inline ? "inline" : "attachment"}; filename*=UTF-8''${name}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
