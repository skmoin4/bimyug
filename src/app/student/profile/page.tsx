import { db } from "@/lib/db";
import { requireStudent } from "@/lib/session";
import { formatDate } from "@/lib/site";
import { Flash, PageTitle, Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { changePassword } from "../actions";

export const metadata = { title: "Profile" };

export default async function StudentProfilePage({ searchParams }: PageProps<"/student/profile">) {
  const { user, student } = await requireStudent();
  const record = await db.user.findUnique({ where: { id: user.id }, select: { phone: true } });

  const facts = [
    ["Name", user.name],
    ["Enrollment no.", student.enrollmentNo],
    ["Email", user.email],
    ["Phone", record?.phone ?? "—"],
    ["Date of birth", formatDate(student.dob)],
    ["City", student.city ?? "—"],
    ["Qualification", student.qualification ?? "—"],
    ["Address", student.address ?? "—"],
  ];

  return (
    <div className="max-w-3xl">
      <PageTitle title="Profile" subtitle="Contact the institute office to correct any of these details." />
      <Flash params={await searchParams} />
      <div className="space-y-6">
        <Section title="My details">
          <dl className="grid gap-5 sm:grid-cols-2">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium text-[var(--p-muted)]">{label}</dt>
                <dd className="mt-0.5 break-words text-sm font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title="Change password">
          <form action={changePassword} className="grid max-w-sm gap-3">
            <div>
              <label className="label">Current password</label>
              <input name="current" type="password" className="field" autoComplete="current-password" required />
            </div>
            <div>
              <label className="label">New password</label>
              <input name="next" type="password" className="field" autoComplete="new-password" minLength={6} required />
            </div>
            <div>
              <label className="label">Confirm new password</label>
              <input name="confirm" type="password" className="field" autoComplete="new-password" minLength={6} required />
            </div>
            <div>
              <Submit>Change password</Submit>
            </div>
          </form>
        </Section>
      </div>
    </div>
  );
}
