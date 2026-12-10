"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { About } from "@/components/About";
import { BlurText } from "@/components/BlurText";
import { ContactForm } from "@/components/ContactForm";
import { DirectChannelsCard } from "@/components/DirectChannelsCard";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { MotionSection } from "@/components/MotionSection";
import { ProjectsGrid } from "@/components/ProjectsGrid";
import { Skills } from "@/components/Skills";
import { PROFILE } from "@/data/fallbackPortfolio";
import type { ExperienceItem, Project, SkillItem } from "@/types";

interface SinglePageSectionsProps {
  projects: Project[];
  experiences: ExperienceItem[];
  skills: SkillItem[];
}

export function SinglePageSections({
  projects,
  experiences,
  skills,
}: SinglePageSectionsProps) {
  const [showStickyNav, setShowStickyNav] = useState(false);
  const [stickyMobileOpen, setStickyMobileOpen] = useState(false);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const next = window.scrollY > window.innerHeight * 0.72;
      setShowStickyNav((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="relative overflow-x-clip bg-[#161124] text-[#F5F1FC]">
      {/* Subtle sticky header that appears only once scrolled past the Hero */}
      <div
        className={`fixed top-0 right-0 left-0 z-40 border-b border-[#CDB8FF]/15 bg-[#161124]/95 transition-transform duration-200 ${
          showStickyNav
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-full opacity-0"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8">
          <Link
            href="/"
            className="text-lg font-medium tracking-tight text-[#F5F1FC] hover:text-[#CDB8FF]"
          >
            {PROFILE.brand}
          </Link>
          <nav
            aria-label="Page Navigation"
            className="flex items-center gap-4 sm:gap-8"
          >
            <Link
              href="/projects"
              className="hidden text-xs font-medium uppercase tracking-[0.16em] text-[#F5F1FC]/80 hover:text-[#CDB8FF] sm:inline"
            >
              Work
            </Link>
            <Link
              href="/about"
              className="hidden text-xs font-medium uppercase tracking-[0.16em] text-[#F5F1FC]/80 hover:text-[#CDB8FF] sm:inline"
            >
              About
            </Link>
            <Link
              href="/journey"
              className="hidden text-xs font-medium uppercase tracking-[0.16em] text-[#F5F1FC]/80 hover:text-[#CDB8FF] sm:inline"
            >
              Journey
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-9 items-center rounded-full bg-[#CDB8FF] px-5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#161124] hover:bg-[#F5F1FC]"
            >
              Let’s talk
            </Link>
            <button
              type="button"
              onClick={() => setStickyMobileOpen((prev) => !prev)}
              aria-label={stickyMobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={stickyMobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CDB8FF]/25 text-[#F5F1FC] sm:hidden"
            >
              {stickyMobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </nav>
        </div>

        {stickyMobileOpen && (
          <div className="border-t border-[#CDB8FF]/15 bg-[#1D172D] px-6 py-4 sm:hidden">
            <div className="flex flex-col gap-3 text-xs font-medium uppercase tracking-[0.16em]">
              <Link
                href="/projects"
                onClick={() => setStickyMobileOpen(false)}
                className="py-1 text-[#F5F1FC]"
              >
                Work
              </Link>
              <Link
                href="/about"
                onClick={() => setStickyMobileOpen(false)}
                className="py-1 text-[#F5F1FC]"
              >
                About
              </Link>
              <Link
                href="/journey"
                onClick={() => setStickyMobileOpen(false)}
                className="py-1 text-[#F5F1FC]"
              >
                Journey
              </Link>
              <Link
                href="/contact"
                onClick={() => setStickyMobileOpen(false)}
                className="py-1 text-[#CDB8FF]"
              >
                Let’s talk
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Zero-blur lavender ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(680px circle at 22% 10%, rgba(205,184,255,0.13), transparent 70%), radial-gradient(660px circle at 82% 40%, rgba(169,141,255,0.1), transparent 70%), radial-gradient(600px circle at 50% 88%, rgba(205,184,255,0.08), transparent 70%)",
        }}
      />

      <main className="relative z-10 mx-auto max-w-6xl space-y-20 px-6 py-20 sm:px-8 sm:py-24">
        {/* About Section */}
        <div id="about" className="scroll-mt-24">
          <About />
        </div>

        {/* Selected Work / Projects Section */}
        <section
          id="work"
          aria-labelledby="selected-work-heading"
          className="scroll-mt-24 space-y-10"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
                Selected Work
              </p>
              <BlurText
                as="h2"
                id="selected-work-heading"
                text="Projects Across Web, APIs & Mobile"
                className="font-display text-3xl font-bold tracking-tight text-[#F5F1FC] sm:text-5xl"
              />
            </div>

            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#CDB8FF] transition-colors hover:text-[#F5F1FC]"
            >
              Open Full Projects Page
              <ArrowRight size={14} />
            </Link>
          </div>

          <ProjectsGrid projects={projects} />
        </section>

        {/* Journey Section: Experience + Skills + Education */}
        <div id="journey" className="scroll-mt-24 space-y-20">
          <div
            id="experience"
            className="experience-band relative left-1/2 w-screen -translate-x-1/2 scroll-mt-24 overflow-hidden py-14"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-cover bg-[center_42%] bg-no-repeat"
              style={{ backgroundImage: "url('/images/experience-bg.jpg')" }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#161124]/85 via-transparent to-[#161124]/85"
            />
            <div className="relative z-10 mx-auto max-w-6xl px-6 sm:px-8">
              <Experience experiences={experiences} />
            </div>
          </div>

          <div id="skills" className="cv-section scroll-mt-24">
            <Skills skills={skills} />
          </div>

          <div id="education" className="cv-section scroll-mt-24">
            <Education />
          </div>
        </div>

        {/* Contact Section */}
        <section
          id="contact"
          aria-labelledby="contact-section-heading"
          className="cv-section scroll-mt-24 space-y-10"
        >
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
              Let’s Talk
            </p>
            <BlurText
              as="h2"
              id="contact-section-heading"
              text="Start a Conversation"
              className="font-display text-3xl font-bold tracking-tight text-[#F5F1FC] sm:text-5xl"
            />
            <p className="text-sm leading-relaxed text-[#F5F1FC]/75 sm:text-base">
              Open to Software Developer, Full Stack, Frontend, and React Native
              roles or collaborative builds.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
            <MotionSection>
              <ContactForm />
            </MotionSection>
            <MotionSection delay={0.1}>
              <DirectChannelsCard />
            </MotionSection>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
