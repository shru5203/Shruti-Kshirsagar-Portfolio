import {
  FALLBACK_EXPERIENCES,
  FALLBACK_PROJECTS,
  FALLBACK_SKILLS,
} from "@/data/fallbackPortfolio";
import type {
  AdminStats,
  AdminUser,
  ContactMessage,
  ExperienceItem,
  Project,
  SkillItem,
} from "@/types";

const DEFAULT_SERVER_API_BASE =
  process.env.NODE_ENV === "production"
    ? "https://shruti-kshirsagar-portfolio-production.up.railway.app/api"
    : "http://127.0.0.1:5000/api";

function getApiBase(): string {
  // Browser requests use the same-origin Next.js `/api/*` rewrite so CORS or
  // preview deployment domains never block contact/admin API requests.
  if (typeof window !== "undefined") {
    return "/api";
  }

  const raw = (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    DEFAULT_SERVER_API_BASE
  )
    .trim()
    .replace(/\/+$/, "");

  return raw.endsWith("/api") ? raw : `${raw}/api`;
}

// Brief circuit breaker on SSR/public fallback reads when the backend is offline
// so page navigations never stall waiting on repeated connection timeouts.
let apiOfflineUntil = 0;
let activeOfflineProbe: Promise<boolean> | null = null;

async function isBackendReachable(): Promise<boolean> {
  if (Date.now() < apiOfflineUntil) return false;
  if (activeOfflineProbe) return activeOfflineProbe;

  const apiBase = getApiBase();
  const isLocal =
    apiBase.includes("127.0.0.1") || apiBase.includes("localhost");

  activeOfflineProbe = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), isLocal ? 250 : 1500);
    try {
      const res = await fetch(`${apiBase}/health`, {
        cache: "no-store",
        signal: controller.signal,
      });
      if (res.ok) {
        apiOfflineUntil = 0;
        return true;
      }
      apiOfflineUntil = Date.now() + 30000;
      return false;
    } catch {
      apiOfflineUntil = Date.now() + 30000;
      return false;
    } finally {
      clearTimeout(timer);
      activeOfflineProbe = null;
    }
  })();

  return activeOfflineProbe;
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs?: number
): Promise<T> {
  const token =
    typeof window !== "undefined"
      ? window.sessionStorage.getItem("shruti_admin_bearer")
      : null;

  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const controller = timeoutMs ? new AbortController() : null;
  const timer =
    controller && timeoutMs
      ? setTimeout(() => controller.abort(), timeoutMs)
      : null;

  const apiBase = getApiBase();

  try {
    const res = await fetch(`${apiBase}${path}`, {
      ...options,
      headers,
      credentials: "include",
      cache: "no-store",
      signal: controller?.signal ?? options.signal,
    });

    if (res.status === 204) {
      return undefined as T;
    }

    const payload = (await res.json().catch(() => ({}))) as {
      error?: string;
      details?: Array<{ field?: string; message?: string }>;
    };
    if (!res.ok) {
      const detailText = Array.isArray(payload.details)
        ? payload.details
            .map((d) => d.message)
            .filter(Boolean)
            .join(" • ")
        : "";
      const message =
        detailText ||
        payload.error ||
        `Request failed with status ${res.status}`;
      throw new Error(message);
    }

    return payload as T;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchPublicWithFastFallback<T>(
  path: string,
  fallbackValue: T
): Promise<{ data: T; source: "api" | "fallback" }> {
  if (!(await isBackendReachable())) {
    return { data: fallbackValue, source: "fallback" };
  }

  try {
    const timeout =
      getApiBase().includes("127.0.0.1") || getApiBase().includes("localhost")
        ? 600
        : 2500;
    const data = await requestJson<T>(path, {}, timeout);
    return { data, source: "api" };
  } catch {
    apiOfflineUntil = Date.now() + 30000;
    return { data: fallbackValue, source: "fallback" };
  }
}

export async function fetchProjectsWithFallback(): Promise<{
  projects: Project[];
  source: "api" | "fallback";
}> {
  const { data, source } = await fetchPublicWithFastFallback(
    "/projects",
    FALLBACK_PROJECTS
  );
  return { projects: data, source };
}

export async function fetchProjectDetailWithFallback(
  slugOrId: string
): Promise<Project | null> {
  const fallback =
    FALLBACK_PROJECTS.find(
      (p) => p.slug === slugOrId || String(p.id) === slugOrId
    ) ?? null;

  if (!(await isBackendReachable())) {
    return fallback;
  }

  try {
    const timeout =
      getApiBase().includes("127.0.0.1") || getApiBase().includes("localhost")
        ? 600
        : 2500;
    return await requestJson<Project>(
      `/projects/${encodeURIComponent(slugOrId)}`,
      {},
      timeout
    );
  } catch {
    apiOfflineUntil = Date.now() + 30000;
    return fallback;
  }
}

export async function fetchExperienceWithFallback(): Promise<{
  experiences: ExperienceItem[];
  source: "api" | "fallback";
}> {
  const { data, source } = await fetchPublicWithFastFallback(
    "/experience",
    FALLBACK_EXPERIENCES
  );
  return { experiences: data, source };
}

export async function fetchSkillsWithFallback(): Promise<{
  skills: SkillItem[];
  source: "api" | "fallback";
}> {
  const { data, source } = await fetchPublicWithFastFallback(
    "/skills",
    FALLBACK_SKILLS
  );
  return { skills: data, source };
}

export async function submitContactMessage(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
  website?: string;
}): Promise<{ message: string; emailSent?: boolean }> {
  return requestJson<{ message: string; emailSent?: boolean }>("/contact", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Admin API helpers
export async function adminLogin(
  email: string,
  password: string
): Promise<{ admin: AdminUser; token: string }> {
  const result = await requestJson<{ admin: AdminUser; token: string }>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );
  if (typeof window !== "undefined" && result.token) {
    window.sessionStorage.setItem("shruti_admin_bearer", result.token);
  }
  return result;
}

export async function adminLogout(): Promise<void> {
  if (typeof window !== "undefined") {
    window.sessionStorage.removeItem("shruti_admin_bearer");
  }
  await requestJson<{ message: string }>("/auth/logout", { method: "POST" });
}

export async function fetchAdminMe(): Promise<{ admin: AdminUser }> {
  return requestJson<{ admin: AdminUser }>("/auth/me");
}

export async function fetchAdminStats(): Promise<AdminStats> {
  return requestJson<AdminStats>("/admin/stats");
}

export async function fetchAdminProjects(): Promise<Project[]> {
  return requestJson<Project[]>("/admin/projects");
}

export interface ProjectPayloadInput {
  title: string;
  slug?: string;
  summary: string;
  description: string;
  highlights: string[];
  role: string;
  category: string;
  imageUrl?: string | null;
  githubUrl?: string | null;
  liveUrl?: string | null;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  technologies: string[];
}

export async function createAdminProject(
  data: ProjectPayloadInput
): Promise<Project> {
  return requestJson<Project>("/projects", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateAdminProject(
  id: number,
  data: ProjectPayloadInput
): Promise<Project> {
  return requestJson<Project>(`/projects/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteAdminProject(id: number): Promise<void> {
  return requestJson<void>(`/projects/${id}`, { method: "DELETE" });
}

export interface ExperiencePayloadInput {
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
  highlights: string[];
  technologies: string[];
  sortOrder: number;
}

export async function createAdminExperience(
  data: ExperiencePayloadInput
): Promise<ExperienceItem> {
  return requestJson<ExperienceItem>("/experience", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateAdminExperience(
  id: number,
  data: ExperiencePayloadInput
): Promise<ExperienceItem> {
  return requestJson<ExperienceItem>(`/experience/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteAdminExperience(id: number): Promise<void> {
  return requestJson<void>(`/experience/${id}`, { method: "DELETE" });
}

export interface SkillPayloadInput {
  name: string;
  category: string;
  sortOrder: number;
}

export async function createAdminSkill(
  data: SkillPayloadInput
): Promise<SkillItem> {
  return requestJson<SkillItem>("/skills", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateAdminSkill(
  id: number,
  data: SkillPayloadInput
): Promise<SkillItem> {
  return requestJson<SkillItem>(`/skills/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function deleteAdminSkill(id: number): Promise<void> {
  return requestJson<void>(`/skills/${id}`, { method: "DELETE" });
}

export async function fetchAdminMessages(): Promise<ContactMessage[]> {
  return requestJson<ContactMessage[]>("/admin/messages");
}

export async function markAdminMessageRead(
  id: number,
  isRead: boolean
): Promise<ContactMessage> {
  return requestJson<ContactMessage>(`/admin/messages/${id}/read`, {
    method: "PATCH",
    body: JSON.stringify({ isRead }),
  });
}

export async function deleteAdminMessage(id: number): Promise<void> {
  return requestJson<void>(`/admin/messages/${id}`, { method: "DELETE" });
}
