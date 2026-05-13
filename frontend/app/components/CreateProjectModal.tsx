"use client";

import { FormEvent, useState } from "react";

import {
  getUserDisplayName,
  type CreateProjectPayload,
  type ProjectMember,
  type ProjectStatus
} from "../../lib/api";

type Props = {
  isOpen: boolean;
  members?: ProjectMember[];
  title?: string;
  description?: string;
  submitLabel?: string;
  showMemberAssignment?: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateProjectPayload) => Promise<void>;
};

const projectStatuses: ProjectStatus[] = [
  "submitted",
  "qc",
  "library_prep",
  "sequencing",
  "analysis",
  "delivered"
];

export default function CreateProjectModal({
  isOpen,
  members = [],
  title = "Create project workflow",
  description = "Assign collaborators and set the initial workflow stage.",
  submitLabel = "Create project",
  showMemberAssignment = true,
  onClose,
  onSubmit
}: Props) {
  const [name, setName] = useState("");
  const [projectType, setProjectType] = useState("");
  const [status, setStatus] = useState<ProjectStatus>("submitted");
  const [eta, setEta] = useState("");
  const [notes, setNotes] = useState("");
  const [memberIds, setMemberIds] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSubmit({
        name,
        projectType,
        status,
        eta,
        notes,
        memberIds: showMemberAssignment ? memberIds : []
      });
      setName("");
      setProjectType("");
      setStatus("submitted");
      setEta("");
      setNotes("");
      setMemberIds([]);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-2xl p-6 shadow-glow">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-biotech-300">
              New Project
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{title}</h2>
            <p className="mt-2 soft-text">{description}</p>
          </div>
          <button type="button" onClick={onClose} className="secondary-button px-4 py-2">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Project name"
              required
              className="field"
            />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as ProjectStatus)}
              className="field"
            >
              {projectStatuses.map((projectStatus) => (
                <option key={projectStatus} value={projectStatus}>
                  {projectStatus.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={projectType}
              onChange={(event) => setProjectType(event.target.value)}
              placeholder="Project type"
              className="field"
            />
            <input
              value={eta}
              onChange={(event) => setEta(event.target.value)}
              placeholder="ETA"
              className="field"
            />
          </div>

          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Notes"
            rows={4}
            className="field min-h-28"
          />

          {showMemberAssignment ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-white">Assign members</p>
              <div className="grid max-h-64 gap-3 overflow-y-auto md:grid-cols-2">
                {members.map((member) => {
                  const checked = memberIds.includes(member.id);
                  return (
                    <label
                      key={member.id}
                      className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(event) => {
                          setMemberIds((current) =>
                            event.target.checked
                              ? [...current, member.id]
                              : current.filter((id) => id !== member.id)
                          );
                        }}
                      />
                      <div>
                        <p className="text-sm font-medium text-white">{getUserDisplayName(member)}</p>
                        <p className="text-xs text-slate-400">{member.email}</p>
                        <p className="soft-text">{member.role}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          ) : null}

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="primary-button">
              {saving ? "Creating..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
