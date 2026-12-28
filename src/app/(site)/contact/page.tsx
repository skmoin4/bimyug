import type { Metadata } from "next";
import { db } from "@/lib/db";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/site/PageHeader";
import { InquiryForm } from "@/components/site/InquiryForm";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage() {
  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { id: true, title: true },
  });

  const details = [
    { label: "Phone", value: site.phone },
    { label: "Email", value: site.email },
    { label: "Address", value: site.address },
  ];

  return (
    <>
      <PageHeader
        sheet="C-500"
        eyebrow="Contact"
        title={
          <>
            Send us your <span className="accent">inquiry.</span>
          </>
        }
        body="Fill in the form and a counsellor will call you with course, batch and fee details."
      />
      <section className="paper border-t border-[var(--rule)]">
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-12 px-5 py-16 lg:grid-cols-[1fr_1.15fr] lg:py-24">
          <dl>
            {details.map(({ label, value }) => (
              <div key={label} data-reveal className="border-t border-[var(--rule-strong)] py-7">
                <dt className="tag">{label}</dt>
                <dd className={`display mt-3 text-3xl sm:text-4xl ${label === "Email" ? "lowercase" : ""}`}>{value}</dd>
              </div>
            ))}
          </dl>
          <div data-reveal className="border border-[var(--rule-strong)]">
            <InquiryForm courses={courses} title="Inquiry form" />
          </div>
        </div>
      </section>
    </>
  );
}
