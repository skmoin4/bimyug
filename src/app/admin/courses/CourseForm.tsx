import type { Course } from "@prisma/client";
import { Section } from "@/components/panel/ui";
import { Submit } from "@/components/panel/Submit";
import { saveCourse } from "../actions";

type Module = { title: string; points: string[] };

export function CourseForm({ course }: { course?: Course }) {
  const modules = ((course?.modules as Module[] | undefined) ?? [])
    .map((m) => `${m.title}: ${m.points.join("; ")}`)
    .join("\n");
  const tools = ((course?.tools as string[] | undefined) ?? []).join(", ");

  return (
    <Section>
      <form action={saveCourse} className="grid gap-4 sm:grid-cols-2">
        {course && <input type="hidden" name="id" value={course.id} />}
        <div className="sm:col-span-2">
          <label className="label">Course title *</label>
          <input name="title" className="field" defaultValue={course?.title} required />
        </div>
        <div>
          <label className="label">URL name</label>
          <input name="slug" className="field font-mono" defaultValue={course?.slug} placeholder="Made from the title if left blank" />
        </div>
        <div>
          <label className="label">Discipline</label>
          <input name="discipline" className="field" defaultValue={course?.discipline} placeholder="Electrical, Architecture…" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">One-line summary</label>
          <input name="tagline" className="field" defaultValue={course?.tagline} />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Description</label>
          <textarea name="description" rows={5} className="field" defaultValue={course?.description} />
        </div>
        <div>
          <label className="label">Duration</label>
          <input name="duration" className="field" defaultValue={course?.duration} placeholder="3 Months" />
        </div>
        <div>
          <label className="label">Mode</label>
          <input name="mode" className="field" defaultValue={course?.mode} placeholder="Online + Classroom" />
        </div>
        <div>
          <label className="label">Eligibility</label>
          <input name="eligibility" className="field" defaultValue={course?.eligibility ?? ""} />
        </div>
        <div>
          <label className="label">Fee (₹)</label>
          <input name="fee" type="number" min={0} className="field" defaultValue={course?.fee ?? ""} placeholder="Blank shows “On request”" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Software (comma separated)</label>
          <input name="tools" className="field" defaultValue={tools} placeholder="AutoCAD, Revit MEP, DIALux" />
        </div>
        <div className="sm:col-span-2">
          <label className="label">Modules (one per line: Module title: point; point; point)</label>
          <textarea name="modules" rows={7} className="field font-mono text-xs" defaultValue={modules} />
        </div>
        <div>
          <label className="label">Display order</label>
          <input name="sortOrder" type="number" className="field" defaultValue={course?.sortOrder ?? 0} />
        </div>
        <label className="flex items-center gap-2 self-end pb-2 text-sm">
          <input type="checkbox" name="published" defaultChecked={course?.published ?? true} className="accent-[#d32118]" />
          Show on the website
        </label>
        <div className="sm:col-span-2">
          <Submit>Save course</Submit>
        </div>
      </form>
    </Section>
  );
}
