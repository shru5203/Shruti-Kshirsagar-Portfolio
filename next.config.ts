import type { NextConfig } from "next";

function getBackendDestinationBase(): string {
  const fallback =
    process.env.NODE_ENV === "production"
      ? "https://shruti-kshirsagar-portfolio-production.up.railway.app/api"
      : "http://127.0.0.1:5000/api";
  const raw = (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    fallback
  )
    .trim()
    .replace(/\/+$/, "");
  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async rewrites() {
    const destinationBase = getBackendDestinationBase();
    return [
      {
        source: "/api/:path*",
        destination: `${destinationBase}/:path*`,
      },
    ];
  },
};

export default nextConfig;
