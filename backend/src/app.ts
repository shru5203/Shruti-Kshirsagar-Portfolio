import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { getEmailServiceStatus } from "./services/emailService.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import experienceRoutes from "./routes/experienceRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import skillRoutes from "./routes/skillRoutes.js";

const VERCEL_DEPLOYMENT_ORIGIN =
  /^https:\/\/shruti-kshirsagar-[a-z0-9-]*\.vercel\.app$/i;

function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, "");
  return (
    env.allowedOrigins.includes(normalized) ||
    VERCEL_DEPLOYMENT_ORIGIN.test(normalized)
  );
}

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        callback(null, isOriginAllowed(origin));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use(express.json({ limit: "256kb" }));
  app.use(cookieParser());

  app.get("/", (_req, res) => {
    res.json({
      status: "ok",
      service: "shruti-portfolio-api",
      health: "/api/health",
      endpoints: [
        "/api/projects",
        "/api/experience",
        "/api/skills",
        "/api/contact",
      ],
    });
  });

  app.get("/favicon.ico", (_req, res) => {
    res.status(204).end();
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      service: "shruti-portfolio-api",
      email: getEmailServiceStatus(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/experience", experienceRoutes);
  app.use("/api/skills", skillRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/admin", adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
