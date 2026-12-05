import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";
import { Skills } from "@/components/Skills";
import {
  fetchExperienceWithFallback,
  fetchSkillsWithFallback,
} from "@/services/api";

export const metadata: Metadata = {
  title: "Journey & Skills",
  description:
    "Career timeline at Vionsys IT Solutions and Greateway Software, categorized technical stack, and academic certifications.",
  alternates: { canonical: "/journey" },
  openGraph: {
    title: "Engineering Journey & Skills | Shruti Kshirsagar",
    description:
      "Experience across MERN, Java Full Stack, React Native, MySQL, MongoDB, and Prisma.",
    url: "/journey",
  },
};

export const revalidate = 30;

export default async function JourneyPage() {
  const [{ experiences }, { skills }] = await Promise.all([
    fetchExperienceWithFallback(),
    fetchSkillsWithFallback(),
  ]);

  return (
    <PageShell>
      <PageHero
        eyebrow="Experience • Skills • Education"
        title="Engineering Journey & Technical Stack"
        description="From full-stack Java MVC modules to MERN and React Native mobile applications, here is the stack and progression behind my work."
      />

      <div className="mx-auto max-w-6xl space-y-16 px-6 py-14 sm:px-8 sm:py-16">
        <Experience experiences={experiences} />
        <div className="cv-section">
          <Skills skills={skills} />
        </div>
        <div className="cv-section">
          <Education />
        </div>

        <div className="studio-card flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl text-[#F5F1FC] sm:text-3xl">
              Want to see these skills in practice?
            </h2>
            <p className="text-sm text-[#F5F1FC]/70">
              Browse five shipped web and mobile projects across HRMS, commerce,
              transit, accounting, and enterprise IT.
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#CDB8FF] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC]"
          >
            View Selected Work
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
