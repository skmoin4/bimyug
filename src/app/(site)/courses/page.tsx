import type { Metadata } from "next";
import { db } from "@/lib/db";
import { CourseDeck } from "@/components/site/CourseDeck";
import { PageHeader } from "@/components/site/PageHeader";
import { Glyph } from "@/components/site/Glyph";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const courses = await db.course.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });

  return (
    <>
      <PageHeader
        sheet="A-100"
        eyebrow="Courses"
        title={
          <>
            BIM and MEP design <span className="accent">programs.</span>
          </>
        }
        body="Choose by discipline. Every course is taught on a building project, with a test after each module and a certificate at the end."
        aside={
          <div className="float" style={{ "--c": "#ff5a6e" } as React.CSSProperties}>
            <Glyph kind="mep" className="mx-auto h-72 w-auto" />
          </div>
        }
      />
      <section className="paper relative border-t border-[var(--rule)] py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-5">
          {courses.length === 0 ? (
            <p className="text-[var(--muted)]">Courses will be announced soon.</p>
          ) : (
            <CourseDeck courses={courses} />
          )}
        </div>
      </section>
    </>
  );
}
