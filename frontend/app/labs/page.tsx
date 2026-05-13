"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AppShell from "../components/AppShell";
import CreateLabModal from "../components/CreateLabModal";
import StatusBadge from "../components/StatusBadge";
import {
  clearToken,
  createLab,
  type CreateLabPayload,
  getCurrentUser,
  getLabs,
  isAuthenticated,
  type Lab,
  type UserProfile
} from "../../lib/api";

export default function LabsPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    loadLabs().catch(() => {
      clearToken();
      router.replace("/login");
    });
  }, [router]);

  async function loadLabs() {
    setLoading(true);
    setError("");
    try {
      const [userData, labData] = await Promise.all([getCurrentUser(), getLabs()]);
      setUser(userData);
      setLabs(labData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load labs");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateLab(payload: CreateLabPayload) {
    await createLab(payload);
    await loadLabs();
  }

  if (loading || !user) {
    return <main className="grid min-h-screen place-items-center text-slate-300">Loading labs...</main>;
  }

  return (
    <AppShell user={user} active="lab">
      <CreateLabModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateLab}
      />

      <section className="mb-8 grid gap-4 lg:grid-cols-[1.5fr_0.9fr]">
        <div className="glass-panel p-6 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
            Lab Section
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white md:text-5xl">
            Research labs, members, and delivery portfolios.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
            Inspect lab leadership, institutions, active projects, and collaborating members from one dark biotech workspace.
          </p>
          {user.role === "admin" ? (
            <div className="mt-6">
              <button type="button" onClick={() => setIsModalOpen(true)} className="primary-button">
                Create lab
              </button>
            </div>
          ) : null}
        </div>
        <div className="glass-panel p-6">
          <p className="text-sm font-medium text-slate-400">Lab overview</p>
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-3xl font-semibold text-white">{labs.length}</p>
              <p className="soft-text">visible labs</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-white">
                {labs.reduce((count, lab) => count + lab.projects.length, 0)}
              </p>
              <p className="soft-text">projects across scope</p>
            </div>
          </div>
        </div>
      </section>

      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}

      <section className="grid gap-5 xl:grid-cols-2">
        {labs.map((lab) => (
          <Link
            key={lab.id}
            href={`/labs/${lab.id}`}
            className="glass-panel group p-6 transition hover:-translate-y-1 hover:border-biotech-400/30"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-biotech-300">
                  {lab.institution || "Research Program"}
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-white">{lab.lab_name}</h3>
                <p className="mt-2 text-sm text-slate-300">PI {lab.pi_name || "Unassigned"}</p>
              </div>
              <StatusBadge status={lab.is_active ? "analysis" : "pending"} />
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="soft-text">Members</p>
                <p className="mt-1 text-lg font-semibold text-white">{lab.members.length}</p>
              </div>
              <div>
                <p className="soft-text">Projects</p>
                <p className="mt-1 text-lg font-semibold text-white">{lab.projects.length}</p>
              </div>
            </div>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
