import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { DirectChannelsCard } from "@/components/DirectChannelsCard";
import { PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Shruti Kshirsagar for software developer opportunities, full-stack web projects, or React Native mobile development.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Shruti Kshirsagar",
    description:
      "Send a message or connect via email and phone for software engineering roles.",
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Let’s Talk"
        title="Start a Conversation"
        description="Open to Software Developer, Full Stack, Frontend, and React Native roles or collaborative builds."
      />

      <div className="mx-auto max-w-6xl px-6 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr]">
          <ContactForm />
          <DirectChannelsCard />
        </div>
      </div>
    </PageShell>
  );
}
