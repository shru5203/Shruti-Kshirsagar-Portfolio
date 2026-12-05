"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { adminLogin } from "@/services/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await adminLogin(email, password);
      router.push("/admin/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid login credentials."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#161124] px-6 py-12 text-[#F5F1FC]">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F1FC]/70 hover:text-[#CDB8FF]"
        >
          <ArrowLeft size={14} />
          Back to Portfolio
        </Link>

        <div className="studio-card space-y-6 rounded-3xl p-8">
          <div className="space-y-2">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#CDB8FF]/40 bg-[#CDB8FF]/12 text-[#CDB8FF]">
              <Lock size={18} />
            </div>
            <h1 className="font-display text-3xl tracking-tight text-[#F5F1FC]">
              Admin Sign In
            </h1>
            <p className="text-sm text-[#F5F1FC]/70">
              Manage portfolio projects, skills, experience, and messages.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium uppercase tracking-[0.14em] text-[#F5F1FC]/80"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="shrutikshirsagar05@gmail.com"
                className="w-full rounded-xl border border-[#CDB8FF]/20 bg-[#140F20] px-4 py-3 text-sm text-[#F5F1FC] placeholder:text-[#F5F1FC]/40 focus:border-[#CDB8FF]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium uppercase tracking-[0.14em] text-[#F5F1FC]/80"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#CDB8FF]/20 bg-[#140F20] px-4 py-3 text-sm text-[#F5F1FC] placeholder:text-[#F5F1FC]/40 focus:border-[#CDB8FF]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-[#CDB8FF]/40 bg-[#CDB8FF]/10 px-4 py-3 text-xs text-[#F5F1FC]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#CDB8FF] text-xs font-semibold uppercase tracking-[0.16em] text-[#161124] transition-transform hover:-translate-y-0.5 hover:bg-[#F5F1FC] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
