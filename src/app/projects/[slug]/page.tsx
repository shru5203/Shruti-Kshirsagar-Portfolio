import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink } from "lucide-react";
import { BlurText } from "@/components/BlurText";
import { GitHubIcon } from "@/components/BrandIcons";
import { MotionSection } from "@/components/MotionSection";
import { PageShell } from "@/components/PageShell";
import {
  fetchProjectDetailWithFallback,
  fetchProjectsWithFallback,
} from "@/services/api";

export const revalidate = 30;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchProjectDetailWithFallback(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: project.title,
    description: project.summary,
    keywords: [
      project.title,
      project.role,
      project.category,
      ...project.technologies.map((t) => t.name),
    ],
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — ${project.role}`,
      description: project.summary,
      url: `/projects/${project.slug}`,
      images: project.imageUrl ? [{ url: project.imageUrl }] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, { projects }] = await Promise.all([
    fetchProjectDetailWithFallback(slug),
    fetchProjectsWithFallback(),
  ]);

  if (!project) {
    notFound();
  }

  const otherProjects = projects
    .filter((p) => p.slug !== project.slug)
    .slice(0, 2);

  return (
    <PageShell>
      <article className="mx-auto max-w-6xl space-y-12 px-6 py-14 sm:px-8 sm:py-20">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F1FC]/75 transition-colors hover:text-[#CDB8FF]"
        >
          <ArrowLeft size={14} />
          Back to Selected Work
        </Link>

        <header className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-12">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-[#CDB8FF]/45 bg-[#CDB8FF]/12 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#CDB8FF]">
                {project.category}
              </span>
              <span className="text-xs uppercase tracking-[0.15em] text-[#F5F1FC]/75">
                {project.role}
              </span>
            </div>

            <BlurText
              as="h1"
              text={project.title}
              immediate
              className="font-display text-4xl font-bold leading-tight tracking-tight text-[#F5F1FC] sm:text-5xl xl:text-6xl"
            />

            <p className="max-w-2xl text-base leading-relaxed text-[#F5F1FC]/75 sm:text-lg">
              {project.summary}
            </p>

            {(project.liveUrl || project.githubUrl) && (
              <div className="flex flex-wrap gap-3 pt-2">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#CDB8FF] px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC]"
                  >
                    Live Demo
                    <ExternalLink size={14} />
                  </a>
                )}
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#CDB8FF]/35 px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F1FC] transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
                  >
                    <GitHubIcon size={14} />
                    Source Code
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="overflow-hidden rounded-3xl border border-[#CDB8FF]/20 bg-[#221B33] shadow-2xl">
            <img
              src={project.imageUrl || "/projects/next-hrms.webp"}
              alt={
                project.imageAlt ||
                `${project.title} — ${project.category} application interface`
              }
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-top"
            />
          </div>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            <MotionSection>
              <section className="studio-card space-y-4 rounded-2xl p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#F5F1FC]">
                  Project Overview
                </h2>
                <p className="text-sm leading-relaxed text-[#F5F1FC]/80 sm:text-base">
                  {project.description}
                </p>
              </section>
            </MotionSection>

            {project.highlights?.length > 0 && (
              <MotionSection delay={0.08}>
                <section className="studio-card space-y-4 rounded-2xl p-6 sm:p-8">
                  <h2 className="font-display text-2xl font-bold text-[#F5F1FC]">
                    Key Contributions
                  </h2>
                  <ul className="space-y-3 text-sm text-[#F5F1FC]/80">
                    {project.highlights.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-[#CDB8FF]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </MotionSection>
            )}
          </div>

          <aside className="space-y-6">
            <div className="studio-card space-y-4 rounded-2xl p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDB8FF]">
                Technologies Used
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech.id ?? tech.name}
                    className="rounded-lg border border-[#CDB8FF]/18 bg-[#161124]/70 px-3 py-1.5 text-xs text-[#F5F1FC]/90"
                  >
                    {tech.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="studio-card space-y-3 rounded-2xl p-6">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDB8FF]">
                Interested in working together?
              </h2>
              <p className="text-sm text-[#F5F1FC]/75">
                Let’s discuss full-stack web or React Native opportunities.
              </p>
              <Link
                href="/contact"
                className="inline-flex rounded-full bg-[#CDB8FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#161124] hover:bg-[#F5F1FC]"
              >
                Get in touch
              </Link>
            </div>
          </aside>
        </div>

        {otherProjects.length > 0 && (
          <section className="space-y-5 border-t border-[#CDB8FF]/15 pt-10">
            <h2 className="font-display text-2xl text-[#F5F1FC]">
              More Projects
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {otherProjects.map((item) => (
                <Link
                  key={item.id}
                  href={`/projects/${item.slug}`}
                  className="studio-card rounded-2xl p-6 transition-transform hover:-translate-y-0.5"
                >
                  <p className="text-xs uppercase tracking-[0.15em] text-[#CDB8FF]">
                    {item.role}
                  </p>
                  <h3 className="mt-1 font-display text-2xl text-[#F5F1FC]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#F5F1FC]/70">
                    {item.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PageShell>
  );
}
