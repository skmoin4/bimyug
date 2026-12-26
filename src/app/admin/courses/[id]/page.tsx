import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Flash, PageTitle } from "@/components/panel/ui";
import { CourseForm } from "../CourseForm";

export const metadata = { title: "Edit course" };

export default async function EditCoursePage({ params, searchParams }: PageProps<"/admin/courses/[id]">) {
  const { id } = await params;
  const course = await db.course.findUnique({ where: { id: Number(id) || 0 } });
  if (!course) notFound();

  return (
    <div className="max-w-3xl">
      <PageTitle title={course.title} back={{ href: "/admin/courses", label: "Courses" }}>
        {course.published && (
          <Link href={`/courses/${course.slug}`} target="_blank" className="btn btn-ghost">
            View on website
          </Link>
        )}
      </PageTitle>
      <Flash params={await searchParams} />
      <CourseForm course={course} />
    </div>
  );
}
