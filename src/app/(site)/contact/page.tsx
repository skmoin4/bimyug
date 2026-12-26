import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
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
    { icon: Phone, label: "Phone", value: site.phone, accent: "#ff7a59" },
    { icon: Mail, label: "Email", value: site.email, accent: "#38d6ff" },
    { icon: MapPin, label: "Address", value: site.address, accent: "#ffc247" },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title={
          <>
            Send us your <span className="ember-text">inquiry.</span>
          </>
        }
        body="Fill in the form and a counsellor will call you with course, batch and fee details."
      />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.2fr]">
        <ul className="space-y-4">
          {details.map(({ icon: Icon, label, value, accent }) => (
            <li key={label} data-reveal className="glass flex items-start gap-5 rounded-3xl p-6">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                style={{ color: accent, background: `${accent}1f`, boxShadow: `0 0 30px -8px ${accent}` }}
              >
                <Icon size={20} />
              </span>
              <span>
                <span className="mono block text-[10px] uppercase tracking-[0.2em] text-white/45">{label}</span>
                <span className="mt-1 block text-lg font-semibold">{value}</span>
              </span>
            </li>
          ))}
        </ul>
        <div data-reveal>
          <InquiryForm courses={courses} title="Inquiry form" />
        </div>
      </section>
    </>
  );
}
