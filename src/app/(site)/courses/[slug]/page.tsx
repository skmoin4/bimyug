import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/site";
import { PageHeader } from "@/components/site/PageHeader";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Glyph, disciplineStyle } from "@/components/site/Glyph";
import { disciplineColor } from "@/components/site/CourseDeck";

type Module = { title: string; points: string[] };

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const course = await db.course.findUnique({ where: { slug } });
  return course ? { title: course.title, description: course.tagline } : {};
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const course = await db.course.findFirst({
    where: { slug, published: true },
    include: {
      batches: { where: { status: { in: ["UPCOMING", "ONGOING"] } }, orderBy: { startDate: "asc" }, take: 3 },
    },
  });
  if (!course) notFound();

  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, title: true },
  });
  const modules = (course.modules as Module[]) ?? [];
  const tools = (course.tools as string[]) ?? [];
  const { kind, code } = disciplineStyle(course.discipline);

  const facts = [
    { label: "Duration", value: course.duration },
    { label: "Mode", value: course.mode },
    { label: "Eligibility", value: course.eligibility ?? "Open to all" },
    { label: "Fee", value: course.fee ? formatINR(course.fee) : "On request" },
  ];

  return (
    <>
      <PageHeader
        sheet={`${code}-200`}
        eyebrow={course.discipline}
        title={course.title}
        body={course.tagline}
        aside={
          <div className="float" style={{ "--c": disciplineColor[kind] } as React.CSSProperties}>
            <Glyph kind={kind} className="mx-auto h-80 w-auto" />
          </div>
        }
      >
        <dl className="mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(({ label, value }) => (
            <div key={label} className="glass !rounded-2xl p-4">
              <dt className="tag">{label}</dt>
              <dd className="mt-2 text-sm font-semibold leading-snug">{value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <section className="paper border-t border-[var(--rule)]">
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-14 px-5 py-16 lg:grid-cols-[1.45fr_1fr] lg:py-24">
          <div>
            <div className="sheet">
              <span>
                <b>01</b>&nbsp;&nbsp;About this course
              </span>
            </div>
            <p data-reveal className="mt-6 whitespace-pre-line text-lg leading-relaxed text-[var(--fg)]">
              {course.description}
            </p>

            {tools.length > 0 && (
              <>
                <div className="sheet mt-16">
                  <span>
                    <b>02</b>&nbsp;&nbsp;Software you will use
                  </span>
                  <span>{String(tools.length).padStart(2, "0")}</span>
                </div>
                <ul className="mt-2">
                  {tools.map((tool) => (
                    <li key={tool} data-reveal className="display border-b border-[var(--rule)] py-3 text-3xl sm:text-4xl">
                      {tool}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {modules.length > 0 && (
              <>
                <div className="sheet mt-16">
                  <span>
                    <b>03</b>&nbsp;&nbsp;Course modules
                  </span>
                  <span>{String(modules.length).padStart(2, "0")}</span>
                </div>
                <div className="relative">
                  <span data-progress className="absolute bottom-0 left-0 top-0 w-0.5 origin-top bg-[var(--accent)]" />
                  {modules.map((mod, i) => (
                    <details key={mod.title} data-reveal className="group border-b border-[var(--rule)] pl-6" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-baseline gap-5 py-5">
                        <span className="mono text-xs text-[var(--faint)]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="display d3 flex-1">{mod.title}</span>
                        <span className="mono text-xl leading-none text-[var(--accent)] transition-transform duration-300 group-open:rotate-45">+</span>
                      </summary>
                      <ul className="space-y-2.5 pb-6 pl-10">
                        {mod.points.map((point) => (
                          <li key={point} className="flex gap-3 text-[0.95rem] leading-relaxed text-[var(--muted)]">
                            <i className="mt-[0.7em] h-px w-4 shrink-0 bg-[var(--rule-strong)]" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                </div>
              </>
            )}
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 lg:self-start">
            {course.batches.length > 0 && (
              <div className="frame p-6">
                <p className="tag">Batches open now</p>
                <ul className="mt-2">
                  {course.batches.map((batch) => (
                    <li key={batch.id} className="flex items-center justify-between gap-4 border-b border-[var(--rule)] py-3.5 text-sm last:border-b-0">
                      <span>
                        <span className="block font-semibold">Starts {formatDate(batch.startDate)}</span>
                        {batch.timing && <span className="text-[var(--muted)]">{batch.timing}</span>}
                      </span>
                      <span className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.14em]">
                        <i className={`h-2 w-2 rounded-full ${batch.status === "ONGOING" ? "bg-[var(--accent)]" : "border border-[var(--rule-strong)]"}`} />
                        {batch.status === "ONGOING" ? "Ongoing" : "Upcoming"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div>
              <InquiryForm courses={courses} defaultCourseId={course.id} title="Enquire about this course" />
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
