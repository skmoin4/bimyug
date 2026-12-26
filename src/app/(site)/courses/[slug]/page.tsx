import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, GraduationCap, IndianRupee, MonitorPlay } from "lucide-react";
import { db } from "@/lib/db";
import { formatDate, formatINR } from "@/lib/site";
import { PageHeader } from "@/components/site/PageHeader";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Glyph, disciplineStyle } from "@/components/site/Glyph";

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
  const { kind, accent } = disciplineStyle(course.discipline);

  const facts = [
    { icon: Clock, label: "Duration", value: course.duration },
    { icon: MonitorPlay, label: "Mode", value: course.mode },
    { icon: GraduationCap, label: "Eligibility", value: course.eligibility ?? "Open to all" },
    { icon: IndianRupee, label: "Fee", value: course.fee ? formatINR(course.fee) : "On request" },
  ];

  return (
    <div style={{ "--accent": accent } as React.CSSProperties}>
      <PageHeader
        eyebrow={course.discipline}
        title={course.title}
        body={course.tagline}
        accent={accent}
        aside={<Glyph kind={kind} accent={accent} className="glyph-float mx-auto h-80 w-auto" />}
      >
        <dl className="mt-10 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass rounded-2xl p-4">
              <Icon size={18} style={{ color: accent }} />
              <dt className="mono mt-3 text-[10px] uppercase tracking-[0.16em] text-white/45">{label}</dt>
              <dd className="mt-1 text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>

      <section className="mx-auto grid max-w-7xl gap-14 px-5 py-20 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <p className="eyebrow">About this course</p>
          <p data-reveal className="mt-6 whitespace-pre-line text-lg leading-relaxed text-white/75">
            {course.description}
          </p>

          {tools.length > 0 && (
            <>
              <p className="eyebrow mt-16">Software you will master</p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {tools.map((tool) => (
                  <span key={tool} data-reveal className="glass rounded-full px-5 py-2.5 text-sm font-semibold">
                    {tool}
                  </span>
                ))}
              </div>
            </>
          )}

          {modules.length > 0 && (
            <>
              <p className="eyebrow mt-16">Course modules</p>
              <div className="relative mt-8 space-y-4 pl-12">
                <span className="absolute bottom-4 left-[1.05rem] top-4 w-px bg-white/10" />
                <span data-progress className="absolute bottom-4 left-[1.05rem] top-4 w-px origin-top" style={{ background: accent }} />
                {modules.map((mod, i) => (
                  <details key={mod.title} data-reveal className="glass group relative rounded-2xl p-5" open={i === 0}>
                    <summary className="flex cursor-pointer list-none items-center gap-4 text-lg font-semibold">
                      <span
                        className="mono absolute -left-12 flex h-9 w-9 items-center justify-center rounded-full border bg-[#0d0a0c] text-xs"
                        style={{ borderColor: `${accent}88`, color: accent }}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {mod.title}
                      <span className="ml-auto text-2xl font-light text-white/40 transition-transform duration-300 group-open:rotate-45">+</span>
                    </summary>
                    <ul className="mt-4 space-y-2.5">
                      {mod.points.map((point) => (
                        <li key={point} className="flex gap-3 text-sm text-white/70">
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: accent }} />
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

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          {course.batches.length > 0 && (
            <div className="glass rounded-[1.8rem] p-6">
              <p className="font-display text-xl font-bold">Upcoming batches</p>
              <ul className="mt-4 divide-y divide-white/10">
                {course.batches.map((batch) => (
                  <li key={batch.id} className="flex items-center justify-between gap-4 py-3.5 text-sm">
                    <span>
                      <span className="block font-semibold">Starts {formatDate(batch.startDate)}</span>
                      {batch.timing && <span className="text-white/50">{batch.timing}</span>}
                    </span>
                    <span
                      className="mono rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em]"
                      style={{ color: accent, borderColor: `${accent}55`, background: `${accent}14` }}
                    >
                      {batch.status === "ONGOING" ? "Ongoing" : "Upcoming"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <InquiryForm courses={courses} defaultCourseId={course.id} title="Enquire about this course" />
        </aside>
      </section>
    </div>
  );
}
