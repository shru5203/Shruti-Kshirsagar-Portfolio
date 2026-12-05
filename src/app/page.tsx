import type { Metadata } from "next";
import { FernhollowExperience } from "@/components/FernhollowExperience";
import { SinglePageSections } from "@/components/SinglePageSections";
import {
  fetchExperienceWithFallback,
  fetchProjectsWithFallback,
  fetchSkillsWithFallback,
} from "@/services/api";

export const metadata: Metadata = {
  title: "Shruti Kshirsagar — Software Developer",
  description:
    "Interactive portfolio of Shruti Kshirsagar showcasing full-stack web applications, REST APIs, React Native mobile apps, experience, and technical skills.",
  alternates: { canonical: "/" },
};

export const revalidate = 30;

export default async function HomePage() {
  const [{ projects }, { experiences }, { skills }] = await Promise.all([
    fetchProjectsWithFallback(),
    fetchExperienceWithFallback(),
    fetchSkillsWithFallback(),
  ]);

  return (
    <>
      <FernhollowExperience />
      <SinglePageSections
        projects={projects}
        experiences={experiences}
        skills={skills}
      />
    </>
  );
}
