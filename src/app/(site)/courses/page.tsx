import type { Metadata } from "next";
import { db } from "@/lib/db";
import { CourseCard } from "@/components/site/CourseCard";
import { PageHeader } from "@/components/site/PageHeader";
import { Glyph } from "@/components/site/Glyph";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage() {
  const courses = await db.course.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });

  return (
    <>
      <PageHeader
        eyebrow="Courses"
        title={
          <>
            BIM and MEP design <span className="ember-text">programs.</span>
          </>
        }
        body="Choose a program by discipline. Every course is taught on a building project, with tests, assignments and a certificate on completion."
        aside={<Glyph kind="mep" accent="#ff6a3d" className="glyph-float mx-auto h-72 w-auto" />}
      />
      <section className="relative mx-auto max-w-7xl px-5 py-20">
        {courses.length === 0 ? (
          <p className="text-white/60">Courses will be announced soon.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, i) => (
              <CourseCard key={course.id} course={course} index={i} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
