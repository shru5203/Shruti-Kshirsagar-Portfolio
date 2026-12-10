import type { Metadata } from "next";
import { FernhollowExperience } from "@/components/FernhollowExperience";
import { SinglePageSections } from "@/components/SinglePageSections";
import {
  fetchExperienceWithFallback,
  fetchProjectsWithFallback,
  fetchSkillsWithFallback,
} from "@/services/api";

export const metadata: Metadata = {
  title: {
    absolute: "Shruti Kshirsagar — Software Developer | Full Stack & React Native",
  },
  description:
    "Full Stack & React Native Developer in Pune. Explore Shruti Kshirsagar's projects, REST APIs, and mobile apps built with React.js, Next.js, and Node.js.",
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
