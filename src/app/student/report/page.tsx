import { requireStudent } from "@/lib/session";
import { PageTitle } from "@/components/panel/ui";
import { Report } from "@/components/panel/Report";
import { PrintButton } from "@/app/certificate/[certNo]/PrintButton";

export const metadata = { title: "My report" };

export default async function MyReportPage() {
  const { student } = await requireStudent();
  return (
    <div className="max-w-5xl">
      <PageTitle title="My report" subtitle="Your attendance, test scores, assignment marks and fees in one place.">
        <PrintButton />
      </PageTitle>
      <Report studentId={student.id} />
    </div>
  );
}
