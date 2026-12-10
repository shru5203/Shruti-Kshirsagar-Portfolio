import type { Metadata } from "next";
import localFont from "next/font/local";
import { PROFILE } from "@/data/fallbackPortfolio";
import { getSiteUrl } from "@/lib/site";
import "./globals.css";

const cormorantGaramond = localFont({
  src: "./fonts/cormorant-garamond-latin.woff2",
  weight: "600 700",
  variable: "--font-display",
  display: "swap",
});

const montserrat = localFont({
  src: "./fonts/montserrat-latin.woff2",
  weight: "400 700",
  variable: "--font-body",
  display: "swap",
});

const petitFormalScript = localFont({
  src: "./fonts/petit-formal-script-latin.woff2",
  weight: "400",
  variable: "--font-hero",
  display: "swap",
});

const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  weight: "400 700",
  variable: "--font-manrope",
  display: "swap",
});

const SITE_URL = getSiteUrl();
const GOOGLE_SITE_VERIFICATION =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Shruti Kshirsagar — Software Developer | Full Stack & React Native",
    template: "%s | Shruti Kshirsagar",
  },
  description:
    "Shruti Kshirsagar — Full Stack & React Native Developer in Pune building responsive web apps, REST APIs, and mobile apps with React.js, Next.js & Node.js.",
  keywords: [
    "Shruti Kshirsagar",
    "Software Developer",
    "Full Stack Developer",
    "React.js Developer",
    "Next.js Developer",
    "React Native Developer",
    "Node.js Express Developer",
    "Pune Software Developer",
  ],
  authors: [{ name: PROFILE.fullName, url: SITE_URL }],
  creator: PROFILE.fullName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Shruti Kshirsagar Portfolio",
    title: "Shruti Kshirsagar — Software Developer | Full Stack & React Native",
    description:
      "Full Stack & React Native Developer in Pune building responsive web apps, REST APIs, and mobile apps with React.js, Next.js & Node.js.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shruti Kshirsagar — Software Developer | Full Stack & React Native",
    description:
      "Full Stack & React Native Developer in Pune building responsive web apps, REST APIs, and mobile apps with React.js, Next.js & Node.js.",
  },
  verification: GOOGLE_SITE_VERIFICATION
    ? { google: GOOGLE_SITE_VERIFICATION }
    : undefined,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const sameAs = [PROFILE.linkedinUrl, PROFILE.githubUrl].filter(Boolean);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    jobTitle: "Full Stack & React Native Developer",
    description: PROFILE.positioning,
    url: SITE_URL,
    email: `mailto:${PROFILE.email}`,
    ...(sameAs.length > 0 ? { sameAs } : {}),
    worksFor: {
      "@type": "Organization",
      name: "Vionsys IT Solutions India Pvt. Ltd.",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "G.H. Raisoni College of Engineering and Management",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    knowsAbout: [
      "React.js",
      "Next.js",
      "React-Query",
      "TypeScript",
      "Node.js",
      "Express.js",
      "React Native",
      "Java",
      "MySQL",
      "MongoDB",
      "Prisma ORM",
    ],
  };

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${montserrat.variable} ${petitFormalScript.variable} ${manrope.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
