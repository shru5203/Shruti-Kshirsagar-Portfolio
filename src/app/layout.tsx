import type { Metadata } from "next";
import { Antonio, Manrope } from "next/font/google";
import { PROFILE } from "@/data/fallbackPortfolio";
import "./globals.css";

const antonio = Antonio({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-antonio",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Shruti Kshirsagar — Software Developer | Full Stack & React Native",
    template: "%s | Shruti Kshirsagar",
  },
  description:
    "Portfolio of Shruti Kshirsagar, Software Developer building responsive web applications, RESTful APIs, and React Native mobile apps using React.js, Next.js, Node.js, Express.js, MySQL, and MongoDB.",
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
  authors: [{ name: PROFILE.fullName }],
  creator: PROFILE.fullName,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Shruti Kshirsagar Portfolio",
    title: "Shruti Kshirsagar — Software Developer",
    description:
      "Full-stack web, REST API, and React Native mobile engineering portfolio of Shruti Kshirsagar.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shruti Kshirsagar — Software Developer",
    description:
      "Full-stack web, REST API, and React Native mobile engineering portfolio.",
  },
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
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: PROFILE.fullName,
    jobTitle: PROFILE.roleTitle,
    url: SITE_URL,
    email: `mailto:${PROFILE.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    knowsAbout: [
      "React.js",
      "Next.js",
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
    <html lang="en" className={`${antonio.variable} ${manrope.variable}`}>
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
