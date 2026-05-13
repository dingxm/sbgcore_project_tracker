"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { clearToken, getLabs, type Lab, type UserProfile } from "../../lib/api";

type Props = {
  user: UserProfile;
  children: ReactNode;
  active: "dashboard" | "project" | "lab" | "admin";
};

export default function AppShell({ user, children, active }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [labs, setLabs] = useState<Lab[]>([]);

  const accessLabel =
    user.role === "admin"
      ? "Global operations"
      : user.role === "PI"
        ? "Lab oversight"
        : "Assigned execution";

  useEffect(() => {
    getLabs().then(setLabs).catch(() => setLabs([]));
  }, [pathname]);

  return (
    <div className="min-h-screen px-4 py-6 md:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="glass-panel mb-8 flex flex-col gap-6 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
              {user.lab_name || "Research Lab"}
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white md:text-4xl">
              SBG core Project Portal
            </h1>
            <p className="mt-2 soft-text">Project tracking for genomics and spatial biology services.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className={
                active === "dashboard"
                  ? "rounded-full bg-biotech-500 px-4 py-2 text-sm font-semibold text-slate-950"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
              }
            >
              Dashboard
            </Link>
            <Link
              href="/labs"
              className={
                active === "lab"
                  ? "rounded-full bg-biotech-500 px-4 py-2 text-sm font-semibold text-slate-950"
                  : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
              }
            >
              Labs
            </Link>
            {user.role === "admin" ? (
              <Link
                href="/admin/users"
                className={
                  active === "admin"
                    ? "rounded-full bg-biotech-500 px-4 py-2 text-sm font-semibold text-slate-950"
                    : "rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white"
                }
              >
                Admin
              </Link>
            ) : null}
            <select
              value={user.lab_id ?? ""}
              onChange={(event) => {
                if (event.target.value) {
                  router.push(`/labs/${event.target.value}`);
                }
              }}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white outline-none"
            >
              {(labs.length ? labs : user.lab_id ? [{ id: user.lab_id, lab_name: user.lab_name || "Current Lab", pi_name: null, institution: null, is_active: true, members: [], projects: [] }] : []).map((lab) => (
                <option key={lab.id} value={lab.id} className="bg-slate-900">
                  {lab.lab_name}
                </option>
              ))}
            </select>
            <span className="rounded-full bg-white/5 px-4 py-2 text-sm font-semibold text-biotech-300 ring-1 ring-white/10">
              {user.role}
            </span>
            <span className="soft-text">{accessLabel}</span>
            <button
              type="button"
              onClick={() => {
                clearToken();
                window.location.href = "/login";
              }}
              className="secondary-button px-4 py-2"
            >
              Logout
            </button>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
