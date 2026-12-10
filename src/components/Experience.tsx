import { Briefcase, MapPin } from "lucide-react";
import type { ExperienceItem } from "@/types";
import { BlurText } from "./BlurText";
import { MotionSection } from "./MotionSection";

export function Experience({ experiences }: { experiences: ExperienceItem[] }) {
  return (
    <section aria-labelledby="experience-heading" className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
          Career Timeline
        </p>
        <BlurText
          as="h2"
          id="experience-heading"
          text="Professional Experience"
          className="font-display text-3xl font-bold tracking-tight text-[#F5F1FC] sm:text-4xl"
        />
      </div>

      <div className="space-y-6">
        {experiences.map((exp, idx) => (
          <MotionSection key={exp.id} delay={idx * 0.08}>
            <article className="studio-card rounded-2xl p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-3 border-b border-[#CDB8FF]/15 pb-5 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.15em] text-[#CDB8FF]">
                    <Briefcase size={13} />
                    <span>{exp.company}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F5F1FC] sm:text-3xl">
                    {exp.position}
                  </h3>
                </div>

                <div className="flex flex-col items-start gap-1 text-xs text-[#F5F1FC]/70 sm:items-end">
                  <span className="rounded-full border border-[#CDB8FF]/25 bg-[#161124]/80 px-3 py-1 font-medium text-[#F5F1FC]">
                    {exp.startDate} — {exp.endDate}
                  </span>
                  <span className="inline-flex items-center gap-1 pt-1">
                    <MapPin size={12} className="text-[#CDB8FF]" />
                    {exp.location}
                  </span>
                </div>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#F5F1FC]/85 sm:text-base">
                {exp.description}
              </p>

              {exp.highlights?.length > 0 && (
                <ul className="mt-4 space-y-2.5 text-sm text-[#F5F1FC]/75">
                  {exp.highlights.map((item, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#CDB8FF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {exp.technologies?.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {exp.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-[#CDB8FF]/15 bg-[#161124]/70 px-2.5 py-1 text-xs text-[#F5F1FC]/90"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </article>
          </MotionSection>
        ))}
      </div>
    </section>
  );
}
