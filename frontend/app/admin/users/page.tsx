"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import AppShell from "../../components/AppShell";
import {
  clearToken,
  createUser,
  getCurrentUser,
  getLabUsers,
  getLabs,
  getUserDisplayName,
  isAuthenticated,
  type Lab,
  type ProjectMember,
  type Role,
  type UserProfile
} from "../../../lib/api";
import { updateUserAssignment } from "../../../lib/api";

export default function AdminUsersPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [users, setUsers] = useState<ProjectMember[]>([]);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [labId, setLabId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    loadData().catch(() => {
      clearToken();
      router.replace("/login");
    });
  }, [router]);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [userData, userList, labList] = await Promise.all([
        getCurrentUser(),
        getLabUsers(),
        getLabs()
      ]);
      if (userData.role !== "admin") {
        router.replace("/");
        return;
      }
      setUser(userData);
      setUsers(userList);
      setLabs(labList);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admin users");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await createUser(firstName, lastName, email, password, role, labId ? Number(labId) : null);
      setFirstName("");
      setLastName("");
      setEmail("");
      setPassword("");
      setRole("member");
      setLabId("");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create user");
    }
  }

  if (loading || !user) {
    return <main className="grid min-h-screen place-items-center text-slate-300">Loading admin tools...</main>;
  }

  return (
    <AppShell user={user} active="admin">
      <section className="mb-8 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="glass-panel p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
            Admin User Management
          </p>
          <h2 className="mt-3 text-3xl font-semibold text-white">Provision PI and member accounts</h2>
          <p className="mt-3 text-sm leading-6 text-slate-300">
            Admins create PI or member accounts and assign them into lab workspaces.
          </p>
        </div>
        <form onSubmit={handleCreate} className="glass-panel grid gap-4 p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="First name" required className="field" />
            <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Last name" required className="field" />
          </div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required className="field" />
          <input value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Temporary password" required className="field" />
          <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="field">
            <option value="member">member</option>
            <option value="PI">PI</option>
            <option value="admin">admin</option>
          </select>
          <select value={labId} onChange={(e) => setLabId(e.target.value)} className="field">
            <option value="">No lab</option>
            {labs.map((lab) => (
              <option key={lab.id} value={lab.id}>
                {lab.lab_name}
              </option>
            ))}
          </select>
          <button type="submit" className="primary-button">Create user</button>
        </form>
      </section>

      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}

      <section className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-white/5 text-slate-400">
              <tr>
                <th className="px-5 py-4 font-medium">Name</th>
                <th className="px-5 py-4 font-medium">Email</th>
                <th className="px-5 py-4 font-medium">Role</th>
                <th className="px-5 py-4 font-medium">Lab</th>
                <th className="px-5 py-4 font-medium">Reassign</th>
              </tr>
            </thead>
            <tbody>
              {users.map((managedUser) => (
                <AdminUserRow key={managedUser.id} managedUser={managedUser} labs={labs} onSaved={loadData} />
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

function AdminUserRow({
  managedUser,
  labs,
  onSaved
}: {
  managedUser: ProjectMember;
  labs: Lab[];
  onSaved: () => Promise<void>;
}) {
  const [role, setRole] = useState<Role>(managedUser.role);
  const [labId, setLabId] = useState(managedUser.lab_id ? String(managedUser.lab_id) : "");

  return (
    <tr className="border-t border-white/5">
      <td className="px-5 py-4 text-white">{getUserDisplayName(managedUser)}</td>
      <td className="px-5 py-4 text-white">{managedUser.email}</td>
      <td className="px-5 py-4">
        <select value={role} onChange={(e) => setRole(e.target.value as Role)} className="field py-2">
          <option value="member">member</option>
          <option value="PI">PI</option>
          <option value="admin">admin</option>
        </select>
      </td>
      <td className="px-5 py-4 text-slate-300">{managedUser.lab_name || "Unassigned"}</td>
      <td className="px-5 py-4">
        <div className="flex flex-wrap gap-2">
          <select value={labId} onChange={(e) => setLabId(e.target.value)} className="field py-2">
            <option value="">No lab</option>
            {labs.map((lab) => (
              <option key={lab.id} value={lab.id}>
                {lab.lab_name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="secondary-button px-4 py-2"
            onClick={async () => {
              await updateUserAssignment(managedUser.id, {
                lab_id: labId ? Number(labId) : null,
                role
              });
              await onSaved();
            }}
          >
            Save
          </button>
        </div>
      </td>
    </tr>
  );
}
