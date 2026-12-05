import Link from "next/link";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { GitHubIcon } from "@/components/BrandIcons";
import type { Project } from "@/types";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="studio-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1">
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] overflow-hidden bg-[#161124]"
      >
        <img
          src={project.imageUrl || "/projects/next-hrms.webp"}
          alt={`${project.title} preview`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute top-3.5 left-3.5 rounded-full border border-[#CDB8FF]/30 bg-[#161124]/90 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F1FC]">
          {project.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs uppercase tracking-[0.14em] text-[#CDB8FF]">
          <span>{project.role}</span>
          {project.featured && (
            <span className="rounded-full border border-[#CDB8FF]/30 bg-[#CDB8FF]/12 px-2.5 py-0.5 text-[10px] text-[#CDB8FF]">
              Featured
            </span>
          )}
        </div>

        <Link href={`/projects/${project.slug}`} className="group/title">
          <h3 className="font-display text-2xl tracking-tight text-[#F5F1FC] transition-colors group-hover/title:text-[#CDB8FF]">
            {project.title}
          </h3>
        </Link>

        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#F5F1FC]/75">
          {project.summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 5).map((tech) => (
            <span
              key={tech.id ?? tech.name}
              className="rounded-md border border-[#CDB8FF]/15 bg-[#161124]/65 px-2.5 py-1 text-[11px] text-[#F5F1FC]/85"
            >
              {tech.name}
            </span>
          ))}
          {project.technologies.length > 5 && (
            <span className="rounded-md border border-[#CDB8FF]/15 px-2 py-1 text-[11px] text-[#F5F1FC]/60">
              +{project.technologies.length - 5}
            </span>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#CDB8FF]/15 pt-4">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F1FC] transition-colors hover:text-[#CDB8FF]"
          >
            View Case Study
            <ArrowUpRight size={14} />
          </Link>

          <div className="flex items-center gap-2.5">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} source code`}
                className="text-[#F5F1FC]/70 transition-colors hover:text-[#CDB8FF]"
              >
                <GitHubIcon size={16} />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Visit ${project.title} live website`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CDB8FF]/45 bg-[#CDB8FF]/12 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#CDB8FF] transition-colors hover:bg-[#CDB8FF] hover:text-[#161124]"
              >
                Live Site
                <ExternalLink size={12} />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
