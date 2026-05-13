"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AppShell from "../../components/AppShell";
import ProgressBar from "../../components/ProgressBar";
import SampleTable from "../../components/SampleTable";
import StatusBadge from "../../components/StatusBadge";
import {
  clearToken,
  createSample,
  deleteSample,
  getCurrentUser,
  getProject,
  getUserDisplayName,
  isAuthenticated,
  type ProjectDetail,
  type SampleStatus,
  type UserProfile,
  updateSample
} from "../../../lib/api";

export default function ProjectDetailPage({ params }: { params: { projectId: string } }) {
  const router = useRouter();
  const projectId = Number(params.projectId);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [sampleName, setSampleName] = useState("");
  const [sampleStatus, setSampleStatus] = useState<SampleStatus>("pending");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const canManage = user?.role === "admin" || user?.role === "PI";

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    loadProject().catch(() => {
      clearToken();
      router.replace("/login");
    });
  }, [router, projectId]);

  async function loadProject() {
    setLoading(true);
    setError("");
    try {
      const [userData, projectData] = await Promise.all([
        getCurrentUser(),
        getProject(projectId)
      ]);
      setUser(userData);
      setProject(projectData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load project");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateSample(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      await createSample(projectId, sampleName, sampleStatus);
      setSampleName("");
      setSampleStatus("pending");
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create sample");
    }
  }

  async function handleStatusChange(
    currentProjectId: number,
    sampleId: number,
    status: SampleStatus
  ) {
    setError("");
    try {
      await updateSample(currentProjectId, sampleId, status);
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update sample");
    }
  }

  async function handleDelete(currentProjectId: number, sampleId: number) {
    setError("");
    try {
      await deleteSample(currentProjectId, sampleId);
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete sample");
    }
  }

  if (loading || !user || !project) {
    return <main className="grid min-h-screen place-items-center text-slate-300">Loading project...</main>;
  }

  return (
    <AppShell user={user} active="project">
      <section className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
            Project Detail
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white md:text-4xl">{project.name}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            Track project workflow stage, sample execution, and collaborator assignment in one
            place.
          </p>
        </div>
        <Link href="/" className="secondary-button">
          Back to dashboard
        </Link>
      </section>

      <section className="mb-8 grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="glass-panel p-6 md:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="soft-text">Current status</p>
              <div className="mt-3">
                <StatusBadge status={project.status} />
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="soft-text">ETA</p>
              <p className="mt-1 text-2xl font-semibold text-white">{project.eta_days} days</p>
            </div>
          </div>

          <div className="mt-8">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="text-slate-400">Project progress</span>
              <span className="font-medium text-white">{project.progress}%</span>
            </div>
            <ProgressBar value={project.progress} />
          </div>
        </div>

        <div className="glass-panel p-6">
          <p className="text-sm font-medium text-white">Assigned members</p>
          <div className="mt-4 space-y-3">
            {project.members.length === 0 ? (
              <p className="soft-text">No assigned members.</p>
            ) : null}
            {project.members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-white">{getUserDisplayName(member)}</p>
                  <p className="text-xs text-slate-400">{member.email}</p>
                  <p className="soft-text">{member.lab_name || "Lab user"}</p>
                </div>
                <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-biotech-300 ring-1 ring-white/10">
                  {member.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {canManage ? (
        <section className="glass-panel mb-8 p-6">
          <div className="mb-5">
            <p className="text-sm font-medium text-white">Add sample</p>
            <p className="mt-1 soft-text">Attach a new sample to this project workflow.</p>
          </div>
          <form onSubmit={handleCreateSample} className="grid gap-4 md:grid-cols-[1.5fr_0.8fr_auto]">
            <input
              value={sampleName}
              onChange={(event) => setSampleName(event.target.value)}
              placeholder="Sample name"
              required
              className="field"
            />
            <select
              value={sampleStatus}
              onChange={(event) => setSampleStatus(event.target.value as SampleStatus)}
              className="field"
            >
              <option value="pending">pending</option>
              <option value="processing">processing</option>
              <option value="completed">completed</option>
            </select>
            <button type="submit" className="primary-button">
              Add sample
            </button>
          </form>
        </section>
      ) : null}

      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">Samples</h3>
            <p className="mt-1 soft-text">Project-linked samples and execution status.</p>
          </div>
        </div>
        <SampleTable
          projectId={project.id}
          samples={project.samples}
          canManage={Boolean(canManage)}
          onStatusChange={handleStatusChange}
          onDelete={handleDelete}
        />
      </section>
    </AppShell>
  );
}
