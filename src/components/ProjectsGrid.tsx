"use client";

import { useMemo, useState } from "react";
import type { Project } from "@/types";
import { ProjectCard } from "./ProjectCard";

export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ["All", ...unique];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="space-y-8">
      <div
        role="tablist"
        aria-label="Filter projects by category"
        className="flex flex-wrap gap-2.5"
      >
        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition-all ${
                active
                  ? "bg-[#CDB8FF] text-[#161124]"
                  : "border border-[#CDB8FF]/20 text-[#F5F1FC]/80 hover:border-[#CDB8FF]/55 hover:text-[#F5F1FC]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="studio-card rounded-2xl p-10 text-center text-sm text-[#F5F1FC]/70">
          No published projects match this filter yet.
        </div>
      ) : (
        <div className="relative space-y-8 pb-8">
          {filtered.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
