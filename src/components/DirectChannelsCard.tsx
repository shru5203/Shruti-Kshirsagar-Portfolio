import { Mail, MapPin, Phone } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/BrandIcons";
import { PROFILE } from "@/data/fallbackPortfolio";

export function DirectChannelsCard() {
  return (
    <aside className="studio-card h-fit space-y-6 rounded-3xl p-6 sm:p-8">
      <h3 className="font-display text-2xl font-bold text-[#F5F1FC]">
        Direct Channels
      </h3>

      <div className="space-y-4 text-sm">
        <a
          href={`mailto:${PROFILE.email}`}
          className="flex items-start gap-3.5 rounded-xl border border-[#CDB8FF]/15 bg-[#161124]/70 p-4 transition-colors hover:border-[#CDB8FF]/50"
        >
          <Mail size={18} className="mt-0.5 shrink-0 text-[#CDB8FF]" />
          <div>
            <p className="text-xs uppercase tracking-wider text-[#F5F1FC]/55">
              Email
            </p>
            <p className="mt-0.5 break-all text-[#F5F1FC]">{PROFILE.email}</p>
          </div>
        </a>

        <a
          href={`tel:${PROFILE.phone.replace(/\s+/g, "")}`}
          className="flex items-start gap-3.5 rounded-xl border border-[#CDB8FF]/15 bg-[#161124]/70 p-4 transition-colors hover:border-[#CDB8FF]/50"
        >
          <Phone size={18} className="mt-0.5 shrink-0 text-[#CDB8FF]" />
          <div>
            <p className="text-xs uppercase tracking-wider text-[#F5F1FC]/55">
              Phone
            </p>
            <p className="mt-0.5 text-[#F5F1FC]">{PROFILE.phone}</p>
          </div>
        </a>

        <div className="flex items-start gap-3.5 rounded-xl border border-[#CDB8FF]/15 bg-[#161124]/70 p-4">
          <MapPin size={18} className="mt-0.5 shrink-0 text-[#CDB8FF]" />
          <div>
            <p className="text-xs uppercase tracking-wider text-[#F5F1FC]/55">
              Location
            </p>
            <p className="mt-0.5 text-[#F5F1FC]">{PROFILE.location}</p>
          </div>
        </div>
      </div>

      {(PROFILE.linkedinUrl || PROFILE.githubUrl) && (
        <div className="flex flex-wrap gap-3 border-t border-[#CDB8FF]/15 pt-5">
          {PROFILE.linkedinUrl && (
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#CDB8FF]/25 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#F5F1FC] hover:border-[#CDB8FF]"
            >
              <LinkedInIcon size={14} />
              LinkedIn
            </a>
          )}
          {PROFILE.githubUrl && (
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#CDB8FF]/25 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[#F5F1FC] hover:border-[#CDB8FF]"
            >
              <GitHubIcon size={14} />
              GitHub
            </a>
          )}
        </div>
      )}
    </aside>
  );
}
