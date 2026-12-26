import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { TEST_GRACE_SECONDS, scoreTest, testDeadline } from "@/lib/fees";
import { requireStudent } from "@/lib/session";
import { hoursAgo } from "@/lib/site";
import { studentBatchIds } from "@/lib/student";
import { Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { startTest, submitTest } from "../../actions";
import { TestTimer } from "./TestTimer";

export const metadata = { title: "Test" };

export default async function StudentTestPage({ params, searchParams }: PageProps<"/student/tests/[id]">) {
  const { id } = await params;
  const { student } = await requireStudent();
  const batchIds = await studentBatchIds(student.id);
  const test = await db.test.findFirst({
    where: { id: Number(id) || 0, published: true, batchId: { in: batchIds } },
    include: { questions: { orderBy: { id: "asc" } }, attempts: { where: { studentId: student.id } } },
  });
  if (!test) notFound();

  let attempt = test.attempts[0] ?? null;
  const deadline = attempt ? testDeadline(attempt.startedAt, test.durationMin) : null;

  // A student who started but never submitted (closed the tab) is closed out once time is over.
  if (attempt && !attempt.submittedAt && deadline && hoursAgo(0).getTime() > deadline.getTime() + TEST_GRACE_SECONDS * 1000) {
    const result = scoreTest(test.questions, {}, test.negativeMark);
    attempt = await db.testAttempt.update({
      where: { id: attempt.id },
      data: { answers: {}, score: result.score, total: result.total, submittedAt: deadline },
    });
  }

  const submitted = !!attempt?.submittedAt;
  const running = !!attempt && !submitted;
  const answers = (attempt?.answers ?? {}) as Record<string, number>;
  const totalMarks = test.questions.reduce((sum, q) => sum + q.marks, 0);
  const result = submitted ? scoreTest(test.questions, answers, test.negativeMark) : null;

  return (
    <div className="max-w-3xl">
      <PageTitle
        title={test.title}
        subtitle={`${test.questions.length} questions · ${totalMarks} marks · ${test.durationMin} minutes${
          test.negativeMark > 0 ? ` · −${test.negativeMark} for each wrong answer` : ""
        }`}
        back={{ href: "/student/tests", label: "Tests" }}
      />
      <Flash params={await searchParams} />

      {!attempt && (
        <Section title="Before you start">
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-[#3b4358]">
            <li>
              You get <strong>{test.durationMin} minutes</strong>. The timer starts when you press Start and keeps running even if you close the page.
            </li>
            <li>When time is over, your marked answers are submitted automatically.</li>
            <li>
              {test.negativeMark > 0
                ? `Each wrong answer deducts ${test.negativeMark} mark${test.negativeMark === 1 ? "" : "s"}. Unanswered questions deduct nothing.`
                : "There is no negative marking."}
            </li>
            <li>You can attempt this test only once.</li>
          </ul>
          <form action={startTest} className="mt-5">
            <input type="hidden" name="testId" value={test.id} />
            <Submit>Start test</Submit>
          </form>
        </Section>
      )}

      {submitted && attempt && result && (
        <div className="brand-gradient mb-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl p-6 text-white">
          <div>
            <p className="text-sm text-white/80">Your score</p>
            <p className="font-display text-4xl font-bold">
              {attempt.score} <span className="text-xl font-medium text-white/70">/ {attempt.total}</span>
            </p>
          </div>
          <p className="text-sm text-white/85">
            {result.correct} correct · {result.wrong} wrong · {result.skipped} skipped
          </p>
        </div>
      )}

      {attempt && (
        <form action={submitTest} className="space-y-4">
          <input type="hidden" name="testId" value={test.id} />
          {running && deadline && <TestTimer deadline={deadline.getTime()} />}
          {test.questions.map((q, i) => {
            const picked = answers[q.id];
            return (
              <Section key={q.id}>
                <p className="font-semibold">
                  {i + 1}. {q.text}{" "}
                  <span className="text-xs font-normal text-[var(--p-muted)]">
                    ({q.marks} mark{q.marks > 1 ? "s" : ""})
                  </span>
                </p>
                <div className="mt-3 space-y-2">
                  {(q.options as string[]).map((option, oi) => {
                    // The correct answer is revealed only after the student has submitted.
                    const state = !submitted
                      ? "border-[var(--p-line)]"
                      : oi === q.correctIndex
                        ? "border-green-300 bg-green-50"
                        : oi === picked
                          ? "border-[#f6c5c1] bg-[var(--p-tint)]"
                          : "border-[var(--p-line)]";
                    return (
                      <label key={oi} className={`flex items-center gap-3 rounded-xl border p-3 text-sm ${state}`}>
                        <input
                          type="radio"
                          name={`q_${q.id}`}
                          value={oi}
                          defaultChecked={picked === oi}
                          disabled={submitted}
                          className="accent-[#d32118]"
                        />
                        {option}
                        {submitted && oi === q.correctIndex && <span className="ml-auto text-xs font-semibold text-green-700">Correct answer</span>}
                        {submitted && oi === picked && oi !== q.correctIndex && (
                          <span className="ml-auto text-xs font-semibold text-[#b81c15]">Your answer</span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </Section>
            );
          })}
          {running && <Submit confirm="Submit the test? You cannot change your answers afterwards.">Submit test</Submit>}
        </form>
      )}
    </div>
  );
}
