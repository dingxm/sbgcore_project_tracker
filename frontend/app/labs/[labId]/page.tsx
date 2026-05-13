"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AppShell from "../../components/AppShell";
import ConfirmArchiveModal from "../../components/ConfirmArchiveModal";
import CreateProjectModal from "../../components/CreateProjectModal";
import CreateLabUserModal from "../../components/CreateLabUserModal";
import ProgressBar from "../../components/ProgressBar";
import StatusBadge from "../../components/StatusBadge";
import {
  archiveLab,
  clearToken,
  createProject,
  createLabUser,
  getCurrentUser,
  getLab,
  getLabUsers,
  getUserDisplayName,
  isAuthenticated,
  type Lab,
  type ProjectMember,
  type Role,
  type UserProfile
} from "../../../lib/api";
import { updateUserAssignment } from "../../../lib/api";

export default function LabDetailPage({ params }: { params: { labId: string } }) {
  const router = useRouter();
  const labId = Number(params.labId);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [lab, setLab] = useState<Lab | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [isCreateProjectOpen, setIsCreateProjectOpen] = useState(false);
  const [users, setUsers] = useState<ProjectMember[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedRole, setSelectedRole] = useState<Role>("member");

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }

    loadLab().catch(() => {
      clearToken();
      router.replace("/login");
    });
  }, [router, labId]);

  async function loadLab() {
    setLoading(true);
    setError("");
    try {
      const [userData, labData] = await Promise.all([getCurrentUser(), getLab(labId)]);
      setUser(userData);
      setLab(labData);
      if (userData.role === "admin") {
        const manageableUsers = await getLabUsers();
        setUsers(manageableUsers);
      } else {
        setUsers([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load lab");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  if (loading || !user || !lab) {
    return <main className="grid min-h-screen place-items-center text-slate-300">Loading lab...</main>;
  }

  const canManageMembers = user.role === "admin";
  const assignableUsers = users.filter((candidate) =>
    candidate.role !== "admin" && candidate.lab_id !== lab.id
  );

  return (
    <AppShell user={user} active="lab">
      <ConfirmArchiveModal
        isOpen={isArchiveOpen}
        title={`Archive ${lab.lab_name}?`}
        description="Archived labs are hidden from dashboards and switchers, but the records remain in the database."
        confirmLabel="Archive lab"
        onClose={() => setIsArchiveOpen(false)}
        onConfirm={async () => {
          await archiveLab(lab.id);
          setIsArchiveOpen(false);
          router.push("/labs");
        }}
      />
      <CreateLabUserModal
        isOpen={isAddUserOpen}
        onClose={() => setIsAddUserOpen(false)}
        onSubmit={async (payload) => {
          await createLabUser(
            lab.id,
            payload.firstName,
            payload.lastName,
            payload.email,
            payload.password,
            payload.role
          );
          await loadLab();
        }}
      />
      <CreateProjectModal
        isOpen={isCreateProjectOpen}
        members={lab.members.filter((member) => member.role !== "admin")}
        showMemberAssignment
        title="Create lab project"
        description="Launch a new sequencing workflow inside this lab, assign members, and define the initial delivery status."
        submitLabel="Create lab project"
        onClose={() => setIsCreateProjectOpen(false)}
        onSubmit={async (payload) => {
          await createProject({
            ...payload,
            labId: lab.id
          });
          await loadLab();
        }}
      />

      <section className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
            Lab Detail
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-semibold text-white md:text-4xl">{lab.lab_name}</h2>
            {!lab.is_active ? <StatusBadge status="pending" /> : null}
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
            View principal investigator, institution, members, and all projects belonging to this lab.
          </p>
        </div>
        <Link href="/labs" className="secondary-button">
          Back to labs
        </Link>
      </section>

      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}

      <section className="mb-8 grid gap-5 xl:grid-cols-[0.9fr_1.3fr]">
        <div className="glass-panel p-6">
          <p className="text-sm font-medium text-white">Lab profile</p>
          <div className="mt-4 space-y-4">
            <div>
              <p className="soft-text">State</p>
              <p className={`mt-1 text-lg font-semibold ${lab.is_active ? "text-emerald-200" : "text-amber-200"}`}>
                {lab.is_active ? "Active" : "Archived"}
              </p>
            </div>
            <div>
              <p className="soft-text">PI name</p>
              <p className="mt-1 text-lg font-semibold text-white">{lab.pi_name || "Unassigned"}</p>
            </div>
            <div>
              <p className="soft-text">Institution</p>
              <p className="mt-1 text-lg font-semibold text-white">{lab.institution || "Unassigned"}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="soft-text">Members</p>
                <p className="mt-1 text-lg font-semibold text-white">{lab.members.length}</p>
              </div>
              <div>
                <p className="soft-text">Projects</p>
                <p className="mt-1 text-lg font-semibold text-white">{lab.projects.length}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium text-white">Members</p>
            {user.role === "admin" ? (
              <button type="button" onClick={() => setIsAddUserOpen(true)} className="secondary-button px-4 py-2">
                Add User
              </button>
            ) : null}
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {lab.members.map((member) => (
              <div
                key={member.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-white">{getUserDisplayName(member)}</p>
                    <p className="text-xs text-slate-400">{member.email}</p>
                    <p className="soft-text">{member.lab_name || lab.lab_name}</p>
                  </div>
                  <StatusBadge status={member.role} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {canManageMembers ? (
        <section className="glass-panel mb-8 p-6">
          <div className="mb-5">
            <h3 className="text-lg font-semibold text-white">Lab Member Assignment</h3>
            <p className="mt-1 soft-text">
              Assign members to this PI lab.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr_auto]">
            <select
              value={selectedUserId}
              onChange={(event) => setSelectedUserId(event.target.value)}
              className="field"
            >
              <option value="">Select user</option>
              {assignableUsers.map((candidate) => (
                <option key={candidate.id} value={candidate.id}>
                  {getUserDisplayName(candidate)} ({candidate.role})
                </option>
              ))}
            </select>
            <select
              value={selectedRole}
              onChange={(event) => setSelectedRole(event.target.value as Role)}
              className="field"
            >
              <option value="member">member</option>
              <option value="PI">PI</option>
            </select>
            <button
              type="button"
              className="primary-button"
              onClick={async () => {
                if (!selectedUserId) return;
                await updateUserAssignment(Number(selectedUserId), {
                  lab_id: lab.id,
                  role: selectedRole
                });
                setSelectedUserId("");
                setSelectedRole("member");
                await loadLab();
              }}
            >
              Assign
            </button>
          </div>
        </section>
      ) : null}

      <section className="glass-panel p-6">
        {user.role === "admin" ? (
          <div className="mb-8 rounded-3xl border border-amber-300/20 bg-amber-300/10 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">Lab Settings</h3>
                <p className="mt-1 text-sm text-slate-300">
                  Archive this lab to hide it from dashboards without deleting the underlying records.
                </p>
              </div>
              <button
                type="button"
                disabled={!lab.is_active}
                onClick={() => setIsArchiveOpen(true)}
                className="rounded-2xl border border-amber-300/20 bg-amber-300/10 px-5 py-3 text-sm font-semibold text-amber-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Archive Lab
              </button>
            </div>
          </div>
        ) : null}

        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-white">Projects</h3>
            <p className="mt-1 soft-text">All projects mapped to this lab.</p>
          </div>
          {user.role === "admin" ? (
            <button
              type="button"
              onClick={() => setIsCreateProjectOpen(true)}
              className="primary-button"
            >
              Create Project
            </button>
          ) : null}
        </div>
        <div className="grid gap-4">
          {lab.projects.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm text-slate-300">
              No projects in this lab yet.
            </div>
          ) : null}
          {lab.projects.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-biotech-400/30"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-biotech-300">
                    {project.project_type || "Research Project"}
                  </p>
                  <h4 className="mt-2 text-xl font-semibold text-white">{project.name}</h4>
                  <p className="mt-2 text-sm text-slate-300">{project.eta || `${project.eta_days} days ETA`}</p>
                </div>
                <StatusBadge status={project.status} />
              </div>
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Progress</span>
                  <span className="font-medium text-white">{project.progress}%</span>
                </div>
                <ProgressBar value={project.progress} />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {project.members.length === 0 ? (
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-400">
                    No assigned members
                  </span>
                ) : null}
                {project.members.map((member) => (
                  <span
                    key={member.id}
                    className="rounded-full border border-biotech-400/20 bg-biotech-400/10 px-3 py-1 text-xs text-biotech-100"
                  >
                    {getUserDisplayName(member)}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </AppShell>
  );
}
