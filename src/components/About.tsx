import Link from "next/link";
import { ArrowRight, Download, Mail, MapPin, Phone } from "lucide-react";
import { PROFILE } from "@/data/fallbackPortfolio";
import { BlurText } from "./BlurText";
import { MotionSection } from "./MotionSection";

export function About() {
  return (
    <MotionSection>
      <section aria-labelledby="about-heading" className="space-y-8">
        <div className="studio-card rounded-3xl p-7 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-start">
            <div className="space-y-5">
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#CDB8FF]">
                About Shruti
              </p>
              <BlurText
                as="h2"
                id="about-heading"
                text={PROFILE.positioning}
                stagger={0.045}
                className="font-display text-3xl font-bold leading-[1.22] tracking-tight text-[#F5F1FC] sm:text-4xl"
              />
              <p className="text-sm leading-relaxed text-[#F5F1FC]/75 sm:text-base">
                {PROFILE.summary}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={PROFILE.resumePath}
                  download="ShrutiKshirsagar_Resume.pdf"
                  className="inline-flex items-center gap-2 rounded-full bg-[#CDB8FF] px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC]"
                >
                  <Download size={15} />
                  Download Resume
                </a>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-full border border-[#CDB8FF]/30 px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#F5F1FC] transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
                >
                  Explore Selected Work
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <aside className="space-y-4 rounded-2xl border border-[#CDB8FF]/15 bg-[#161124]/85 p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CDB8FF]">
                Quick Details
              </h3>

              <dl className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="mt-0.5 shrink-0 text-[#CDB8FF]" />
                  <div>
                    <dt className="text-xs text-[#F5F1FC]/55">Location</dt>
                    <dd className="text-[#F5F1FC]">{PROFILE.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail size={16} className="mt-0.5 shrink-0 text-[#CDB8FF]" />
                  <div>
                    <dt className="text-xs text-[#F5F1FC]/55">Email</dt>
                    <dd>
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="text-[#F5F1FC] hover:text-[#CDB8FF]"
                      >
                        {PROFILE.email}
                      </a>
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone size={16} className="mt-0.5 shrink-0 text-[#CDB8FF]" />
                  <div>
                    <dt className="text-xs text-[#F5F1FC]/55">Phone</dt>
                    <dd>
                      <a
                        href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
                        className="text-[#F5F1FC] hover:text-[#CDB8FF]"
                      >
                        {PROFILE.phone}
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>

              <div className="grid grid-cols-2 gap-3 border-t border-[#CDB8FF]/15 pt-4">
                <div className="rounded-xl border border-[#CDB8FF]/10 bg-[#221B33]/80 p-3">
                  <p className="text-2xl font-bold text-[#CDB8FF]">5+</p>
                  <p className="text-[11px] uppercase tracking-wider text-[#F5F1FC]/65">
                    Web & Mobile Apps
                  </p>
                </div>
                <div className="rounded-xl border border-[#CDB8FF]/10 bg-[#221B33]/80 p-3">
                  <p className="text-2xl font-bold text-[#CDB8FF]">10+</p>
                  <p className="text-[11px] uppercase tracking-wider text-[#F5F1FC]/65">
                    App Modules Built
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </MotionSection>
  );
}
