import type { Metadata } from "next";
import { About } from "@/components/About";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";
import { fetchExperienceWithFallback } from "@/services/api";

export const metadata: Metadata = {
  title: "About",
  description:
    "Background, software development experience, B.Tech IT education, certifications, and downloadable resume of Shruti Kshirsagar.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Shruti Kshirsagar — Software Developer",
    description:
      "Full-stack and React Native developer experience, education, and resume.",
    url: "/about",
  },
};

export const revalidate = 30;

export default async function AboutPage() {
  const { experiences } = await fetchExperienceWithFallback();

  return (
    <PageShell>
      <PageHero
        eyebrow="About Me"
        title="Rooted in Curiosity. Built With Code."
        description="Software Developer with hands-on experience across React.js, Next.js, Node.js, Express.js, React Native, and SQL/NoSQL databases."
        backgroundImage="/images/about-bg.webp"
      />

      <div className="mx-auto max-w-6xl space-y-16 px-6 py-14 sm:px-8 sm:py-16">
        <About />
        <div className="cv-section">
          <Experience experiences={experiences} />
        </div>
        <div className="cv-section">
          <Education />
        </div>
      </div>
    </PageShell>
  );
}
