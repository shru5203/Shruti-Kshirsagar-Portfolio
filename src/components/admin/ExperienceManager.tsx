"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createAdminExperience,
  deleteAdminExperience,
  updateAdminExperience,
} from "@/services/api";
import type { ExperienceItem } from "@/types";

interface Props {
  experiences: ExperienceItem[];
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  company: "",
  position: "",
  location: "Pune",
  startDate: "",
  endDate: "",
  description: "",
  highlightsText: "",
  technologiesText: "",
  sortOrder: 0,
};

export function ExperienceManager({ experiences, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function startEdit(exp: ExperienceItem) {
    setEditingId(exp.id);
    setForm({
      company: exp.company,
      position: exp.position,
      location: exp.location,
      startDate: exp.startDate,
      endDate: exp.endDate,
      description: exp.description,
      highlightsText: exp.highlights.join("\n"),
      technologiesText: exp.technologies.join(", "),
      sortOrder: exp.sortOrder,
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
      company: form.company,
      position: form.position,
      location: form.location,
      startDate: form.startDate,
      endDate: form.endDate,
      description: form.description,
      highlights: form.highlightsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      if (editingId) {
        await updateAdminExperience(editingId, payload);
      } else {
        await createAdminExperience(payload);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save experience."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm("Delete this experience entry?")) return;
    await deleteAdminExperience(id);
    if (editingId === id) resetForm();
    await onRefresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div className="space-y-4">
        <h2 className="font-display text-2xl text-[#f5efe2]">
          Experience ({experiences.length})
        </h2>

        <div className="space-y-3">
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="studio-card flex flex-col justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <p className="font-semibold text-[#f5efe2]">{exp.position}</p>
                <p className="text-xs text-[#f5efe2]/65">
                  {exp.company} • {exp.startDate} – {exp.endDate}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(exp)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#f5efe2]/15 px-3 text-xs text-[#f5efe2]/85 hover:border-[#f5efe2]/40"
                >
                  <Pencil size={13} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(exp.id)}
                  aria-label={`Delete ${exp.position}`}
                  className="inline-flex h-9 items-center justify-center rounded-lg border border-[#eb4b98]/30 px-3 text-xs text-[#ffd0df] hover:bg-[#eb4b98]/15"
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
            {editingId ? "Edit Experience" : "Add Experience"}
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
            placeholder="Company Name"
            value={form.company}
            onChange={(e) => setForm({ ...form, company: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="text"
            required
            placeholder="Position / Role"
            value={form.position}
            onChange={(e) => setForm({ ...form, position: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="text"
            required
            placeholder="Location"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="number"
            min={0}
            placeholder="Sort Order"
            value={form.sortOrder}
            onChange={(e) =>
              setForm({ ...form, sortOrder: Number(e.target.value) })
            }
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="text"
            required
            placeholder="Start Date (e.g. May 2026)"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
          <input
            type="text"
            required
            placeholder="End Date (e.g. Present)"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
          />
        </div>

        <textarea
          required
          rows={3}
          placeholder="Summary description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <textarea
          rows={3}
          placeholder="Highlights (one per line)"
          value={form.highlightsText}
          onChange={(e) =>
            setForm({ ...form, highlightsText: e.target.value })
          }
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <input
          type="text"
          placeholder="Technologies (comma-separated)"
          value={form.technologiesText}
          onChange={(e) =>
            setForm({ ...form, technologiesText: e.target.value })
          }
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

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
          {saving
            ? "Saving..."
            : editingId
              ? "Update Experience"
              : "Add Experience"}
        </button>
      </form>
    </div>
  );
}
