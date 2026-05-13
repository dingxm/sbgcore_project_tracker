"use client";

import { FormEvent, useState } from "react";

import type { Role } from "../../lib/api";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: Role;
  }) => Promise<void>;
};

export default function CreateLabUserModal({ isOpen, onClose, onSubmit }: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("member");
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
      await onSubmit({ firstName, lastName, email, password, role });
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setRole("member");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add user");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-xl p-6 shadow-glow">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-biotech-300">
              Add Lab User
            </p>
            <p className="mt-2 soft-text">Create a PI or member user inside this lab.</p>
          </div>
          <button type="button" onClick={onClose} className="secondary-button px-4 py-2">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" required className="field" />
            <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" required className="field" />
          </div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="field" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Temporary password" required className="field" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="field">
            <option value="member">member</option>
            <option value="PI">PI</option>
          </select>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="primary-button">
              {saving ? "Creating..." : "Add user"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
