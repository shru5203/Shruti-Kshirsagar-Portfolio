import type { SkillItem } from "@/types";
import { BlurText } from "./BlurText";
import { MotionSection } from "./MotionSection";

const CATEGORY_ORDER = [
  "Frontend",
  "Backend",
  "Databases",
  "Mobile",
  "Tools & Workflow",
  "Core Concepts",
];

const ACCENT_MAP: Record<string, string> = {
  Frontend: "border-[#CDB8FF]/45 bg-[#CDB8FF]/10 text-[#CDB8FF]",
  Backend: "border-[#F5F1FC]/30 bg-[#F5F1FC]/5 text-[#F5F1FC]",
  Databases: "border-[#CDB8FF]/45 bg-[#CDB8FF]/10 text-[#CDB8FF]",
  Mobile: "border-[#F5F1FC]/30 bg-[#F5F1FC]/5 text-[#F5F1FC]",
  "Tools & Workflow": "border-[#CDB8FF]/45 bg-[#CDB8FF]/10 text-[#CDB8FF]",
  "Core Concepts": "border-[#F5F1FC]/30 bg-[#F5F1FC]/5 text-[#F5F1FC]",
};

export function Skills({ skills }: { skills: SkillItem[] }) {
  const grouped = skills.reduce<Record<string, SkillItem[]>>((acc, skill) => {
    if (!acc[skill.category]) acc[skill.category] = [];
    acc[skill.category].push(skill);
    return acc;
  }, {});

  const orderedCategories = [
    ...CATEGORY_ORDER.filter((c) => grouped[c]?.length),
    ...Object.keys(grouped).filter((c) => !CATEGORY_ORDER.includes(c)),
  ];

  return (
    <section aria-labelledby="skills-heading" className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
          Capabilities
        </p>
        <BlurText
          as="h2"
          id="skills-heading"
          text="Technical Skills & Workflow"
          className="font-display text-3xl font-bold tracking-tight text-[#F5F1FC] sm:text-4xl"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {orderedCategories.map((category, idx) => {
          const items = grouped[category] ?? [];
          const accent =
            ACCENT_MAP[category] ||
            "border-[#CDB8FF]/35 bg-[#CDB8FF]/10 text-[#CDB8FF]";
          return (
            <MotionSection key={category} delay={idx * 0.05}>
              <div className="studio-card flex h-full flex-col rounded-2xl p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3
                    className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] ${accent}`}
                  >
                    {category}
                  </h3>
                  <span className="text-xs text-[#F5F1FC]/45">
                    {items.length}
                  </span>
                </div>

                <ul className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <li
                      key={skill.id}
                      className="rounded-lg border border-[#CDB8FF]/15 bg-[#161124]/70 px-3 py-1.5 text-xs text-[#F5F1FC]/90 transition-colors hover:border-[#CDB8FF]/45"
                    >
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            </MotionSection>
          );
        })}
      </div>
    </section>
  );
}
