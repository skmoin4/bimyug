import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { db } from "@/lib/db";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Motion } from "@/components/site/Motion";

export const dynamic = "force-dynamic";

// Site-only type: a characterful display face for titles and a clean text face.
const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["500", "700", "800"] });
const text = Manrope({ variable: "--font-text", subsets: ["latin"], weight: ["400", "500", "700"] });

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true },
  });

  return (
    <Motion className={`${display.variable} ${text.variable}`}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer courses={courses} />
    </Motion>
  );
}
