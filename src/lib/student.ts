import "server-only";
import { db } from "./db";

/** Batches the student currently belongs to (dropped enrollments are excluded). */
export async function studentBatchIds(studentId: number) {
  const rows = await db.enrollment.findMany({
    where: { studentId, status: { not: "DROPPED" } },
    select: { batchId: true },
  });
  return rows.map((r) => r.batchId);
}
