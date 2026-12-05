import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { PROFILE } from "@/data/fallbackPortfolio";

export function Footer() {
  return (
    <footer className="border-t border-[#CDB8FF]/15 bg-[#120D1E]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <Link
            href="/"
            className="text-lg font-medium tracking-tight text-[#F5F1FC] hover:text-[#CDB8FF]"
          >
            {PROFILE.brand}
          </Link>
          <p className="max-w-md text-sm text-[#F5F1FC]/70">
            {PROFILE.fullName} — {PROFILE.roleTitle} crafting responsive web,
            backend API, and React Native mobile applications.
          </p>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#CDB8FF]/80">
            <MapPin size={13} />
            {PROFILE.location}
          </p>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap gap-6 text-xs uppercase tracking-[0.16em] text-[#F5F1FC]/75"
          >
            <Link href="/" className="hover:text-[#CDB8FF]">
              Home
            </Link>
            <Link href="/projects" className="hover:text-[#CDB8FF]">
              Work
            </Link>
            <Link href="/about" className="hover:text-[#CDB8FF]">
              About
            </Link>
            <Link href="/journey" className="hover:text-[#CDB8FF]">
              Journey
            </Link>
            <Link href="/contact" className="hover:text-[#CDB8FF]">
              Contact
            </Link>
            <Link href="/admin/login" className="hover:text-[#CDB8FF]">
              Admin
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Email Shruti"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CDB8FF]/20 text-[#F5F1FC]/85 transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
            >
              <Mail size={15} />
            </a>
            {PROFILE.linkedinUrl && (
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CDB8FF]/20 text-[#F5F1FC]/85 transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
              >
                <LinkedInIcon size={15} />
              </a>
            )}
            {PROFILE.githubUrl && (
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#CDB8FF]/20 text-[#F5F1FC]/85 transition-colors hover:border-[#CDB8FF] hover:text-[#CDB8FF]"
              >
                <GitHubIcon size={15} />
              </a>
            )}
          </div>

          <p className="text-xs text-[#F5F1FC]/45">
            © {new Date().getFullYear()} {PROFILE.fullName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
