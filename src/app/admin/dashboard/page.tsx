"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, RefreshCw } from "lucide-react";
import { ExperienceManager } from "@/components/admin/ExperienceManager";
import { MessagesManager } from "@/components/admin/MessagesManager";
import { ProjectsManager } from "@/components/admin/ProjectsManager";
import { SkillsManager } from "@/components/admin/SkillsManager";
import {
  adminLogout,
  fetchAdminMe,
  fetchAdminMessages,
  fetchAdminProjects,
  fetchAdminStats,
  fetchExperienceWithFallback,
  fetchSkillsWithFallback,
} from "@/services/api";
import type {
  AdminStats,
  AdminUser,
  ContactMessage,
  ExperienceItem,
  Project,
  SkillItem,
} from "@/types";

type Tab = "projects" | "experience" | "skills" | "messages";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("projects");

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<ExperienceItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);

  const loadDashboardData = useCallback(async () => {
    const [statsRes, projectsRes, expRes, skillsRes, messagesRes] =
      await Promise.all([
        fetchAdminStats(),
        fetchAdminProjects(),
        fetchExperienceWithFallback(),
        fetchSkillsWithFallback(),
        fetchAdminMessages(),
      ]);

    setStats(statsRes);
    setProjects(projectsRes);
    setExperiences(expRes.experiences);
    setSkills(skillsRes.skills);
    setMessages(messagesRes);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const meRes = await fetchAdminMe();
        if (!active) return;
        setAdmin(meRes.admin);
        await loadDashboardData();
      } catch {
        if (active) router.replace("/admin/login");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadDashboardData, router]);

  async function handleLogout() {
    await adminLogout().catch(() => undefined);
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#161124] text-sm text-[#F5F1FC]/75">
        Verifying admin session...
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="min-h-screen bg-[#161124] text-[#F5F1FC]">
      <header className="border-b border-[#CDB8FF]/15 bg-[#1D172D]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-lg font-medium tracking-tight hover:text-[#CDB8FF]">
              SHRUTI.
            </Link>
            <span className="rounded-full border border-[#CDB8FF]/40 bg-[#CDB8FF]/12 px-3 py-0.5 text-[11px] uppercase tracking-wider text-[#CDB8FF]">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden text-[#F5F1FC]/70 sm:inline">
              {admin.email}
            </span>
            <button
              type="button"
              onClick={loadDashboardData}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#CDB8FF]/20 px-3.5 text-[#F5F1FC]/90 hover:border-[#CDB8FF]"
            >
              <RefreshCw size={13} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#CDB8FF] px-4 font-semibold text-[#161124] hover:bg-[#F5F1FC]"
            >
              <LogOut size={13} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-10 sm:px-8">
        {stats && (
          <section
            aria-label="Portfolio overview metrics"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div className="studio-card rounded-2xl p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#F5F1FC]/60">
                Projects
              </p>
              <p className="mt-2 font-display text-4xl text-[#F5F1FC]">
                {stats.publishedProjects}
                <span className="text-lg text-[#F5F1FC]/45">
                  /{stats.totalProjects}
                </span>
              </p>
            </div>
            <div className="studio-card rounded-2xl p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#F5F1FC]/60">
                Skills
              </p>
              <p className="mt-2 font-display text-4xl text-[#CDB8FF]">
                {stats.totalSkills}
              </p>
            </div>
            <div className="studio-card rounded-2xl p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#F5F1FC]/60">
                Experience Roles
              </p>
              <p className="mt-2 font-display text-4xl text-[#F5F1FC]">
                {stats.totalExperience}
              </p>
            </div>
            <div className="studio-card rounded-2xl p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#F5F1FC]/60">
                Unread Messages
              </p>
              <p className="mt-2 font-display text-4xl text-[#CDB8FF]">
                {stats.unreadMessages}
                <span className="text-lg text-[#F5F1FC]/45">
                  /{stats.totalMessages}
                </span>
              </p>
            </div>
          </section>
        )}

        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="flex flex-wrap gap-2 border-b border-[#CDB8FF]/15 pb-4"
        >
          {(
            [
              ["projects", "Projects"],
              ["experience", "Experience"],
              ["skills", "Skills"],
              ["messages", "Messages"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeTab === key}
              onClick={() => setActiveTab(key)}
              className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.15em] transition-colors ${
                activeTab === key
                  ? "bg-[#CDB8FF] text-[#161124]"
                  : "border border-[#CDB8FF]/20 text-[#F5F1FC]/80 hover:border-[#CDB8FF]/55"
              }`}
            >
              {label}
              {key === "messages" && stats && stats.unreadMessages > 0
                ? ` (${stats.unreadMessages})`
                : ""}
            </button>
          ))}
        </div>

        {activeTab === "projects" && (
          <ProjectsManager projects={projects} onRefresh={loadDashboardData} />
        )}
        {activeTab === "experience" && (
          <ExperienceManager
            experiences={experiences}
            onRefresh={loadDashboardData}
          />
        )}
        {activeTab === "skills" && (
          <SkillsManager skills={skills} onRefresh={loadDashboardData} />
        )}
        {activeTab === "messages" && (
          <MessagesManager messages={messages} onRefresh={loadDashboardData} />
        )}
      </main>
    </div>
  );
}
