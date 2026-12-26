import { db } from "@/lib/db";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Motion } from "@/components/site/Motion";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true },
  });

  return (
    <Motion>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer courses={courses} />
    </Motion>
  );
}
