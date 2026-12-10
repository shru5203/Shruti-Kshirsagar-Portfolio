import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";
import { MotionSection } from "@/components/MotionSection";
import type { Project } from "@/types";

export function ProjectCard({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  const numberLabel = String(index + 1).padStart(2, "0");
  const stickyTopOffset = 88 + Math.min(index, 6) * 20;

  return (
    <article
      className="stack-card group rounded-3xl p-6 transition-colors duration-300 sm:p-8 lg:p-10 md:sticky"
      style={{
        top: `${stickyTopOffset}px`,
        zIndex: index + 1,
      }}
    >
      <div className="grid gap-7 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
        {/* Left Column: Index, Title, Description, Tech Pills, Links */}
        <div className="flex flex-col space-y-5">
          <div className="flex items-start justify-between gap-4">
            <span
              aria-hidden="true"
              className="index-outline text-6xl leading-none tracking-tight select-none sm:text-7xl"
            >
              {numberLabel}
            </span>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <span className="rounded-full border border-[#CDB8FF]/30 bg-[#161124]/80 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#CDB8FF]">
                {project.category}
              </span>
              {project.featured && (
                <span className="rounded-full border border-[#CDB8FF]/35 bg-[#CDB8FF]/12 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#CDB8FF]">
                  Featured
                </span>
              )}
            </div>
          </div>

          <MotionSection>
            <div className="space-y-2.5">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#CDB8FF]/90">
                {project.role}
              </p>
              <Link href={`/projects/${project.slug}`} className="block group/title">
                <h3 className="font-display text-3xl leading-[1.15] font-bold tracking-tight text-[#F5F1FC] transition-colors group-hover/title:text-[#CDB8FF] sm:text-4xl">
                  {project.title}
                </h3>
              </Link>
              <p className="max-w-xl text-sm leading-relaxed text-[#F5F1FC]/75 sm:text-base">
                {project.summary}
              </p>
            </div>
          </MotionSection>

          <div className="flex flex-wrap gap-2">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech.id ?? tech.name}
                className="rounded-lg border border-[#CDB8FF]/18 bg-[#161124]/75 px-3 py-1 text-xs text-[#F5F1FC]/85"
              >
                {tech.name}
              </span>
            ))}
            {project.technologies.length > 4 && (
              <span className="rounded-lg border border-[#CDB8FF]/18 bg-[#161124]/50 px-2.5 py-1 text-xs text-[#F5F1FC]/60">
                +{project.technologies.length - 4}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#CDB8FF] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC]"
            >
              View Case Study
              <ArrowUpRight size={14} />
            </Link>

            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.title} live website`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CDB8FF]/35 bg-[#161124]/75 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F1FC] transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
              >
                Live Site
                <ExternalLink size={12} />
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CDB8FF]/25 text-[#F5F1FC]/80 transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
              >
                <GitHubIcon size={16} />
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Framed Project Preview Image */}
        <Link
          href={`/projects/${project.slug}`}
          className="block overflow-hidden rounded-2xl border border-[#CDB8FF]/25 bg-gradient-to-br from-[#2B2142] via-[#1C152E] to-[#120D1E] p-2.5 shadow-xl transition-transform duration-300 group-hover:scale-[1.01] sm:p-3.5"
        >
          <div className="mb-2.5 flex items-center gap-1.5 px-1">
            <span className="h-2 w-2 rounded-full bg-[#CDB8FF]/55" />
            <span className="h-2 w-2 rounded-full bg-[#CDB8FF]/35" />
            <span className="h-2 w-2 rounded-full bg-[#CDB8FF]/20" />
          </div>
          <div className="overflow-hidden rounded-xl border border-[#CDB8FF]/15 bg-[#161124]">
            <img
              src={project.imageUrl || "/projects/next-hrms.webp"}
              alt={
                project.imageAlt ||
                `${project.title} — ${project.category} application interface`
              }
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        </Link>
      </div>
    </article>
  );
}
