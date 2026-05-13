"use client";

import { FormEvent, useState } from "react";

import type { CreateLabPayload } from "../../lib/api";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateLabPayload) => Promise<void>;
};

export default function CreateLabModal({ isOpen, onClose, onSubmit }: Props) {
  const [labName, setLabName] = useState("");
  const [institution, setInstitution] = useState("");
  const [piFirstName, setPiFirstName] = useState("");
  const [piLastName, setPiLastName] = useState("");
  const [piEmail, setPiEmail] = useState("");
  const [piPassword, setPiPassword] = useState("");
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
        labName,
        institution,
        piFirstName,
        piLastName,
        piEmail,
        piPassword
      });
      setLabName("");
      setInstitution("");
      setPiFirstName("");
      setPiLastName("");
      setPiEmail("");
      setPiPassword("");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create lab");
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
              New Lab
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Create research lab</h2>
            <p className="mt-2 soft-text">Add a new lab space to the workflow console.</p>
          </div>
          <button type="button" onClick={onClose} className="secondary-button px-4 py-2">
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={labName}
            onChange={(event) => setLabName(event.target.value)}
            placeholder="Lab name"
            required
            className="field"
          />
          <input
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            placeholder="Institution"
            className="field"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={piFirstName}
              onChange={(event) => setPiFirstName(event.target.value)}
              placeholder="PI first name"
              required
              className="field"
            />
            <input
              value={piLastName}
              onChange={(event) => setPiLastName(event.target.value)}
              placeholder="PI last name"
              required
              className="field"
            />
          </div>
          <input
            value={piEmail}
            onChange={(event) => setPiEmail(event.target.value)}
            placeholder="PI email"
            type="email"
            required
            className="field"
          />
          <input
            value={piPassword}
            onChange={(event) => setPiPassword(event.target.value)}
            placeholder="PI temporary password"
            required
            className="field"
          />
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="primary-button">
              {saving ? "Creating..." : "Create lab"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
