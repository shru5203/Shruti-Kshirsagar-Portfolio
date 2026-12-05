import dotenv from "dotenv";

dotenv.config();

const originsRaw = process.env.FRONTEND_ORIGIN || "http://localhost:3000";

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || "development",
  isProd: process.env.NODE_ENV === "production",
  allowedOrigins: originsRaw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "dev-only-jwt-secret-change-before-production"),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieName: "shruti_admin_token",
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
    mailTo:
      process.env.MAIL_TO ||
      process.env.SMTP_USER ||
      process.env.ADMIN_EMAIL ||
      "shrutikshirsagar05@gmail.com",
    autoReply: process.env.SMTP_AUTO_REPLY !== "false",
  },
};

if (env.isProd && !env.jwtSecret) {
  throw new Error("JWT_SECRET must be set in production.");
}
