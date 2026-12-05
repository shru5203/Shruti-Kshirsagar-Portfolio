"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import {
  createAdminSkill,
  deleteAdminSkill,
  updateAdminSkill,
} from "@/services/api";
import type { SkillItem } from "@/types";

interface Props {
  skills: SkillItem[];
  onRefresh: () => Promise<void>;
}

const CATEGORIES = [
  "Frontend",
  "Backend",
  "Databases",
  "Mobile",
  "Tools & Workflow",
  "Core Concepts",
];

export function SkillsManager({ skills, onRefresh }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Frontend");
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function startEdit(skill: SkillItem) {
    setEditingId(skill.id);
    setName(skill.name);
    setCategory(skill.category);
    setSortOrder(skill.sortOrder);
    setError("");
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("Frontend");
    setSortOrder(0);
    setError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = { name, category, sortOrder: Number(sortOrder) || 0 };
      if (editingId) {
        await updateAdminSkill(editingId, payload);
      } else {
        await createAdminSkill(payload);
      }
      resetForm();
      await onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save skill.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await deleteAdminSkill(id);
    if (editingId === id) resetForm();
    await onRefresh();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-4">
        <h2 className="font-display text-2xl text-[#f5efe2]">
          Skills ({skills.length})
        </h2>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {skills.map((skill) => (
            <div
              key={skill.id}
              className="studio-card flex items-center justify-between gap-2 rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-[#f5efe2]">
                  {skill.name}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#f5efe2]/55">
                  {skill.category} • #{skill.sortOrder}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(skill)}
                  aria-label={`Edit ${skill.name}`}
                  className="rounded-lg border border-[#f5efe2]/15 p-2 text-[#f5efe2]/80 hover:border-[#f5efe2]/40"
                >
                  <Pencil size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(skill.id)}
                  aria-label={`Delete ${skill.name}`}
                  className="rounded-lg border border-[#eb4b98]/30 p-2 text-[#ffd0df] hover:bg-[#eb4b98]/15"
                >
                  <Trash2 size={12} />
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
            {editingId ? "Edit Skill" : "Add Skill"}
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

        <input
          type="text"
          required
          placeholder="Skill Name (e.g. TypeScript)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full rounded-xl border border-[#f5efe2]/15 bg-[#09090e] px-3.5 py-2.5 text-sm text-[#f5efe2]"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <input
          type="number"
          min={0}
          placeholder="Sort Order"
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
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
          {saving ? "Saving..." : editingId ? "Update Skill" : "Add Skill"}
        </button>
      </form>
    </div>
  );
}
