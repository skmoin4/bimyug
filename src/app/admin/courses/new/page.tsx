import { Flash, PageTitle } from "@/components/panel/ui";
import { CourseForm } from "../CourseForm";

export const metadata = { title: "New course" };

export default async function NewCoursePage({ searchParams }: PageProps<"/admin/courses/new">) {
  return (
    <div className="max-w-3xl">
      <PageTitle title="New course" back={{ href: "/admin/courses", label: "Courses" }} />
      <Flash params={await searchParams} />
      <CourseForm />
    </div>
  );
}
