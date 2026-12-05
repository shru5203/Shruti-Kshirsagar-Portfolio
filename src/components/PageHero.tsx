import type { ReactNode } from "react";
import { FlowerFieldCanvas } from "@/components/FlowerFieldCanvas";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  backgroundImage?: string;
  children?: ReactNode;
}

export function PageHero({
  eyebrow,
  title,
  description,
  backgroundImage,
  children,
}: PageHeroProps) {
  return (
    <section
      aria-label={title}
      className="relative isolate flex h-[380px] items-center overflow-hidden border-b border-[#CDB8FF]/15 sm:h-[420px]"
    >
      {backgroundImage ? (
        <img
          src={backgroundImage}
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right"
        />
      ) : (
        <FlowerFieldCanvas />
      )}

      {/* Contrast scrim: stronger on left behind text, lighter on right to keep artwork clear, plus bottom fade into #161124 */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${
          backgroundImage
            ? "from-[#161124]/25 via-transparent to-[#161124]"
            : "from-[#161124]/45 via-[#161124]/25 to-[#161124]"
        }`}
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${
          backgroundImage
            ? "from-[#161124]/92 via-[#161124]/65 to-[#161124]/10"
            : "from-[#161124]/65 via-[#161124]/25 to-transparent"
        }`}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <div className="max-w-3xl space-y-4">
          <p className="inline-flex items-center rounded-full border border-[#CDB8FF]/45 bg-[#161124]/80 px-3.5 py-1 text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
            {eyebrow}
          </p>
          <h1 className="font-display text-4xl leading-[0.98] tracking-tight text-[#F5F1FC] drop-shadow-[0_3px_22px_rgba(22,17,36,0.85)] sm:text-6xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#F5F1FC]/95 drop-shadow-[0_2px_14px_rgba(22,17,36,0.9)] sm:text-base">
            {description}
          </p>
          {children && <div className="pt-2">{children}</div>}
        </div>
      </div>
    </section>
  );
}
