"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createAdminProject,
  deleteAdminProject,
  updateAdminProject,
} from "@/services/api";
import type { Project } from "@/types";

interface Props {
  projects: Project[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  title: "",
  slug: "",
  role: "Full Stack Developer",
  category: "Full Stack",
  summary: "",
  description: "",
  highlightsText: "",
  technologiesText: "",
  imageUrl: "",
  githubUrl: "",
  liveUrl: "",
  featured: false,
  published: true,
  sortOrder: 0,
};

export function ProjectsManager({ projects, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function startEdit(proj: Project) {
    setEditingId(proj.id);
    setForm({
      title: proj.title,
      slug: proj.slug,
      role: proj.role,
      category: proj.category,
      summary: proj.summary,
      description: proj.description,
      highlightsText: proj.highlights.join("\n"),
      technologiesText: proj.technologies.map((t) => t.name).join(", "),
      imageUrl: proj.imageUrl || "",
      githubUrl: proj.githubUrl || "",
      liveUrl: proj.liveUrl || "",
      featured: proj.featured,
      published: proj.published,
      sortOrder: proj.sortOrder,
    });
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title: form.title,
      slug: form.slug || undefined,
      role: form.role,
      category: form.category,
      summary: form.summary,
      description: form.description,
      highlights: form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      imageUrl: form.imageUrl || null,
      githubUrl: form.githubUrl || null,
      liveUrl: form.liveUrl || null,
      featured: form.featured,
      published: form.published,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editingId) {
        await updateAdminProject(editingId, payload);
      } else {
        await createAdminProject(payload);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this project permanently?")) return;
    await deleteAdminProject(id);
    if (editingId === id) resetForm();
    await onRefresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-4">
        <h2 className="font-display text-2xl text-[#f5efe2]">
          Projects ({projects.length})
        </h2>

        <div className="space-y-3">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="studio-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[#f5efe2]">
                    {proj.title}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] uppercase tracking-wider ${
                      proj.published
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}
                  >
                    {proj.published ? "Published" : "Draft"}
                  </span>
                  {proj.featured && (
                    <span className="rounded-full bg-[#c06cf5]/15 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-[#c06cf5]">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#f5efe2]/60">
                  {proj.role} • {proj.category}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(proj)}
                  aria-label={`Edit ${proj.title}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#CDB8FF]/20 px-3 text-xs text-[#F5F1FC]/85 hover:border-[#CDB8FF]"
                >
                  <Pencil size={13} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(proj.id)}
                  aria-label={`Delete ${proj.title}`}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-rose-400/35 px-3 text-xs text-rose-200 hover:bg-rose-500/15"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="studio-card h-fit space-y-4 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl text-[#f5efe2]">
            {editingId ? "Edit Project" : "Add New Project"}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs uppercase tracking-wider text-[#ff7b47]"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Project Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="text"
            placeholder="Slug (auto if blank)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="text"
            required
            placeholder="Role (e.g. Full Stack Developer)"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          >
            <option value="Full Stack">Full Stack</option>
            <option value="Mobile">Mobile</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
          </select>
        </div>

        <input
          type="text"
          required
          placeholder="Short summary (1-2 sentences)"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <textarea
          required
          rows={3}
          placeholder="Detailed project description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <textarea
          rows={3}
          placeholder="Key contributions (one per line)"
          value={form.highlightsText}
          onChange={(e) =>
            setForm({ ...form, highlightsText: e.target.value })
          }
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <input
          type="text"
          placeholder="Technologies (comma-separated: Next.js, Node.js, MySQL)"
          value={form.technologiesText}
          onChange={(e) =>
            setForm({ ...form, technologiesText: e.target.value })
          }
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            placeholder="Image path (/projects/...)"
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="url"
            placeholder="GitHub URL (optional)"
            value={form.githubUrl}
            onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="url"
            placeholder="Live URL (optional)"
            value={form.liveUrl}
            onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#f5efe2]/85">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(e) => setForm({ ...form, published: e.target.checked })}
            />
            Published
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />
            Featured
          </label>
          <label className="inline-flex items-center gap-2">
            Order:
            <input
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(e) =>
                setForm({ ...form, sortOrder: Number(e.target.value) })
              }
              className="w-16 rounded-lg border border-[#f5efe2]/15 bg-[#09090e] px-2 py-1 text-xs"
            />
          </label>
        </div>

        {error && (
          <p className="rounded-xl border border-[#eb4b98]/40 bg-[#eb4b98]/10 px-3 py-2 text-xs text-[#ffd0df]">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#CDB8FF] px-6 text-xs font-semibold uppercase tracking-[0.15em] text-[#161124] hover:bg-[#F5F1FC] disabled:opacity-60"
        >
          <Plus size={14} />
          {saving ? "Saving..." : editingId ? "Update Project" : "Create Project"}
        </button>
      </form>
    </div>
  );
}
