const PRODUCTION_FALLBACK_URL =
  "https://shruti-kshirsagar-developer-portfol.vercel.app";

/**
 * Resolves the canonical site URL across local development and Vercel deployments.
 */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return process.env.NODE_ENV === "production"
    ? PRODUCTION_FALLBACK_URL
    : "http://localhost:3000";
}
