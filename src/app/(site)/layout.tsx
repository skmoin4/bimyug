import { Barlow_Condensed, IBM_Plex_Sans } from "next/font/google";
import { db } from "@/lib/db";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { Motion } from "@/components/site/Motion";

export const dynamic = "force-dynamic";

// Site-only type: condensed titles in the manner of drawing title blocks, and a plain technical text face.
const barlow = Barlow_Condensed({ variable: "--font-barlow", subsets: ["latin"], weight: ["500", "600", "700"] });
const plex = IBM_Plex_Sans({ variable: "--font-plex", subsets: ["latin"], weight: ["400", "500", "600"] });

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const courses = await db.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: "asc" },
    select: { slug: true, title: true },
  });

  return (
    <Motion className={`${barlow.variable} ${plex.variable}`}>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer courses={courses} />
    </Motion>
  );
}
