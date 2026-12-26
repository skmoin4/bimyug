/** Pure helpers for fee schedules and test timing, shared by both panels. */

export type InstallmentRow = { id: number; dueDate: Date; amount: number; note: string | null };
export type ScheduledInstallment = InstallmentRow & {
  paid: number;
  status: "PAID" | "PARTIAL" | "DUE" | "OVERDUE";
};

/**
 * Payments are not tied to one installment, so the total paid is applied to
 * installments in due-date order: the oldest dues are cleared first.
 */
export function buildSchedule(installments: InstallmentRow[], totalPaid: number, now: Date): ScheduledInstallment[] {
  let left = totalPaid;
  return [...installments]
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
    .map((row) => {
      const paid = Math.min(row.amount, Math.max(0, left));
      left -= paid;
      const overdue = row.dueDate.getTime() < now.getTime();
      const status = paid >= row.amount ? "PAID" : overdue ? "OVERDUE" : paid > 0 ? "PARTIAL" : "DUE";
      return { ...row, paid, status };
    });
}

/** Amount whose due date has passed and is still unpaid. */
export function overdueAmount(schedule: ScheduledInstallment[]) {
  return schedule.filter((s) => s.status === "OVERDUE").reduce((sum, s) => sum + (s.amount - s.paid), 0);
}

/** Seconds a submission may arrive after the timer ends (slow networks, auto-submit). */
export const TEST_GRACE_SECONDS = 90;

export function testDeadline(startedAt: Date, durationMin: number) {
  return new Date(startedAt.getTime() + durationMin * 60_000);
}

export function scoreTest(
  questions: { id: number; correctIndex: number; marks: number }[],
  answers: Record<string, number>,
  negativeMark: number,
) {
  let score = 0;
  let total = 0;
  let correct = 0;
  let wrong = 0;
  for (const q of questions) {
    total += q.marks;
    const picked = answers[q.id];
    if (picked === undefined) continue;
    if (picked === q.correctIndex) {
      score += q.marks;
      correct++;
    } else {
      score -= negativeMark;
      wrong++;
    }
  }
  return { score: Math.round(score * 100) / 100, total, correct, wrong, skipped: questions.length - correct - wrong };
}

/** wa.me link with the reminder text filled in; the admin just presses send. */
export function whatsappLink(phone: string | null | undefined, text: string) {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 10) return null;
  const number = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
