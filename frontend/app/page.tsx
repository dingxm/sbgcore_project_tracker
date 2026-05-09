"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AppShell from "./components/AppShell";
import CreateProjectModal from "./components/CreateProjectModal";
import ProgressBar from "./components/ProgressBar";
import StatusBadge from "./components/StatusBadge";
import {
  clearToken,
  createProject,
  getCurrentUser,
  getLabUsers,
  getProjects,
  isAuthenticated,
  type Project,
  type ProjectMember,
  type ProjectStatus,
  type UserProfile
} from "../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    loadDashboard().catch(() => {
      clearToken();
      router.replace("/login");
    });
  }, [router]);

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const [userData, projectData, memberData] = await Promise.all([
        getCurrentUser(),
        getProjects(),
        getLabUsers()
      ]);
      setUser(userData);
      setProjects(projectData);
      setMembers(memberData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateProject(payload: {
    name: string;
    status: ProjectStatus;
    memberIds: number[];
  }) {
    await createProject(payload.name, payload.status, payload.memberIds);
    await loadDashboard();
  }

  if (loading || !user) {
    return <main className="grid min-h-screen place-items-center text-slate-300">Loading dashboard...</main>;
  }

  return (
    <AppShell user={user} active="dashboard">
      <CreateProjectModal
        isOpen={isModalOpen}
        members={members}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateProject}
      />

      <section className="mb-8 grid gap-4 lg:grid-cols-[1.5fr_0.9fr]">
        <div className="glass-panel p-6 md:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
            Portfolio
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-semibold text-white md:text-5xl">
            Project workflow visibility across the sequencing lifecycle.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
            Review active delivery stages, check project ETAs, and move from intake to delivered
            without leaving the monolith.
          </p>
          {user.role !== "member" ? (
            <div className="mt-6">
              <button type="button" onClick={() => setIsModalOpen(true)} className="primary-button">
                Create project
              </button>
            </div>
          ) : null}
        </div>

        <div className="glass-panel p-6">
          <p className="text-sm font-medium text-slate-400">Access scope</p>
          <div className="mt-4 space-y-4">
            <div>
              <p className="text-3xl font-semibold text-white">{projects.length}</p>
              <p className="soft-text">visible projects</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-white">{members.length}</p>
              <p className="soft-text">available collaborators</p>
            </div>
          </div>
        </div>
      </section>

      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}

      <section className="grid gap-5 xl:grid-cols-2">
        {projects.length === 0 ? (
          <div className="glass-panel p-8 text-sm text-slate-300">No projects available.</div>
        ) : null}
        {projects.map((project) => (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="glass-panel group p-6 transition hover:-translate-y-1 hover:border-biotech-400/30"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-biotech-300">
                  Project #{project.id}
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-white">{project.name}</h3>
              </div>
              <StatusBadge status={project.status} />
            </div>

            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Workflow progress</span>
                <span className="font-medium text-white">{project.progress}%</span>
              </div>
              <ProgressBar value={project.progress} />
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="soft-text">ETA</p>
                <p className="mt-1 text-lg font-semibold text-white">{project.eta_days} days</p>
              </div>
              <div>
                <p className="soft-text">Members</p>
                <p className="mt-1 text-lg font-semibold text-white">{project.members.length}</p>
              </div>
              <div>
                <p className="soft-text">Stage</p>
                <p className="mt-1 text-lg font-semibold capitalize text-white">
                  {project.status.replace("_", " ")}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.members.slice(0, 4).map((member) => (
                <span
                  key={member.id}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                >
                  {member.email}
                </span>
              ))}
              {project.members.length > 4 ? (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
                  +{project.members.length - 4} more
                </span>
              ) : null}
            </div>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}
