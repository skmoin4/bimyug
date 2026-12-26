import { PageTitle } from "@/components/panel/ui";
import { Report } from "@/components/panel/Report";
import { PrintButton } from "@/app/certificate/[certNo]/PrintButton";

export const metadata = { title: "Performance report" };

export default async function StudentReportPage({ params }: PageProps<"/admin/students/[id]/report">) {
  const { id } = await params;
  return (
    <div className="max-w-5xl">
      <PageTitle title="Performance report" back={{ href: `/admin/students/${id}`, label: "Student" }}>
        <PrintButton />
      </PageTitle>
      <Report studentId={Number(id) || 0} />
    </div>
  );
}
