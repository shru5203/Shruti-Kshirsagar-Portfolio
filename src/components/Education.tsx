import { Award, GraduationCap } from "lucide-react";
import { CERTIFICATIONS, EDUCATION } from "@/data/fallbackPortfolio";
import { BlurText } from "./BlurText";
import { MotionSection } from "./MotionSection";

export function Education() {
  return (
    <section aria-labelledby="education-heading" className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
          Academic & Training
        </p>
        <BlurText
          as="h2"
          id="education-heading"
          text="Education & Certifications"
          className="font-display text-3xl font-bold tracking-tight text-[#F5F1FC] sm:text-4xl"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <MotionSection>
          <div className="studio-card h-full rounded-2xl p-6 sm:p-8">
            <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#CDB8FF]">
              <GraduationCap size={16} />
              <span>Degree</span>
            </div>

            {EDUCATION.map((edu) => (
              <div key={edu.degree} className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#F5F1FC]">
                  {edu.degree}
                </h3>
                <p className="text-sm text-[#F5F1FC]/80">{edu.institution}</p>
                <span className="inline-block rounded-full border border-[#CDB8FF]/25 bg-[#161124]/80 px-3 py-1 text-xs text-[#F5F1FC]/85">
                  {edu.period}
                </span>
              </div>
            ))}
          </div>
        </MotionSection>

        <MotionSection delay={0.08}>
          <div className="studio-card h-full rounded-2xl p-6 sm:p-8">
            <div className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#CDB8FF]">
              <Award size={16} />
              <span>Certifications & Training</span>
            </div>

            <div className="space-y-5">
              {CERTIFICATIONS.map((cert) => (
                <div
                  key={`${cert.title}-${cert.issuer}`}
                  className="border-b border-[#CDB8FF]/15 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-semibold text-[#F5F1FC]">
                      {cert.title}
                    </h3>
                    <span className="text-xs text-[#F5F1FC]/60">
                      {cert.period}
                    </span>
                  </div>
                  <p className="text-xs text-[#F5F1FC]/70">{cert.issuer}</p>
                  {cert.items && (
                    <ul className="mt-2 space-y-1 text-xs text-[#F5F1FC]/80">
                      {cert.items.map((item) => (
                        <li key={item} className="flex items-center gap-2">
                          <span className="h-1 w-1 rounded-full bg-[#CDB8FF]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </MotionSection>
      </div>
    </section>
  );
}
