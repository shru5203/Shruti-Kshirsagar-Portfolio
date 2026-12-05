import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { fetchProjectsWithFallback } from "@/services/api";

export const metadata: Metadata = {
  title: "Selected Work",
  description:
    "Explore web, full-stack, and React Native mobile projects by Shruti Kshirsagar including Next HRMS, Izzah, Transient Pay, Envoici, and Agora Global.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Selected Work | Shruti Kshirsagar",
    description:
      "Shipped full-stack web applications, REST APIs, and React Native mobile apps.",
    url: "/projects",
  },
};

export const revalidate = 30;

export default async function ProjectsPage() {
  const { projects } = await fetchProjectsWithFallback();

  return (
    <PageShell>
      <PageHero
        eyebrow="Selected Work"
        title="Projects Across Web, APIs & Mobile"
        description="A curated collection of full-stack web applications, REST API integrations, and React Native mobile apps detailing my exact roles and engineering contributions."
      />

      <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 sm:py-16">
        <ProjectsGrid projects={projects} />
      </div>
    </PageShell>
  );
}
