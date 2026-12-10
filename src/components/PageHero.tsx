import type { ReactNode } from "react";
import { BlurText } from "@/components/BlurText";
import { FlowerFieldCanvas } from "@/components/FlowerFieldCanvas";
import { MotionSection } from "@/components/MotionSection";

interface PageHeroProps {
  title: string;
  description: string;
  backgroundImage?: string;
  children?: ReactNode;
}

export function PageHero({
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
            ? "from-[#161124]/95 via-[#161124]/75 via-45% to-transparent"
            : "from-[#161124]/65 via-[#161124]/25 to-transparent"
        }`}
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-8">
        <div
          className={`text-left space-y-4 ${
            backgroundImage
              ? "max-w-lg md:max-w-[52%] lg:max-w-[540px]"
              : "max-w-3xl"
          }`}
        >
          <BlurText
            as="h1"
            text={title}
            immediate
            className={`font-display font-bold tracking-tight text-[#F5F1FC] drop-shadow-[0_3px_22px_rgba(22,17,36,0.85)] ${
              backgroundImage
                ? "text-3xl leading-[1.12] sm:text-4xl lg:text-5xl"
                : "text-4xl leading-[1.18] sm:text-6xl"
            }`}
          />
          <MotionSection delay={0.35}>
            <p
              className={`text-sm leading-relaxed text-[#F5F1FC]/95 drop-shadow-[0_2px_14px_rgba(22,17,36,0.9)] sm:text-base ${
                backgroundImage ? "max-w-md sm:max-w-lg" : "max-w-2xl"
              }`}
            >
              {description}
            </p>
          </MotionSection>
          {children && <div className="pt-2">{children}</div>}
        </div>
      </div>
    </section>
  );
}
