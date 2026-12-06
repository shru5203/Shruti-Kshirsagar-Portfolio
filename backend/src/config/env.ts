import dotenv from "dotenv";

dotenv.config();

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "https://shruti-kshirsagar-developer-portfol.vercel.app",
];

const originsRaw = process.env.FRONTEND_ORIGIN || "";

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, "");
}

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  allowedOrigins: Array.from(
    new Set([
      ...DEFAULT_ALLOWED_ORIGINS,
      ...originsRaw.split(",").map(normalizeOrigin).filter(Boolean),
    ])
  ),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-jwt-secret-change-before-production"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieName: "shruti_admin_token",
  smtp: {
    host: (process.env.SMTP_HOST || "smtp.gmail.com").trim(),
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: (process.env.SMTP_USER || "").trim(),
    // Google displays App Passwords in 4-char groups separated by spaces; normalize them cleanly.
    pass: (process.env.SMTP_PASS || "").trim().replace(/\s+/g, ""),
    mailTo: (
      process.env.MAIL_TO ||
      process.env.SMTP_USER ||
      process.env.ADMIN_EMAIL ||
      "shrutikshirsagar05@gmail.com"
    ).trim(),
    autoReply: process.env.SMTP_AUTO_REPLY !== "false",
  },
  emailApi: {
    resendApiKey: (process.env.RESEND_API_KEY || "").trim(),
    resendFrom: (
      process.env.RESEND_FROM || "Shruti Portfolio <onboarding@resend.dev>"
    ).trim(),
    brevoApiKey: (process.env.BREVO_API_KEY || "").trim(),
    brevoFrom: (
      process.env.BREVO_FROM ||
      process.env.SMTP_USER ||
      process.env.MAIL_TO ||
      "shrutikshirsagar05@gmail.com"
    ).trim(),
  },
};

if (env.isProd && !env.jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
}
