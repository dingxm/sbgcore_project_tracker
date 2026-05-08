"use client";

import type { CSSProperties, FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AppShell from "./components/AppShell";
import {
  clearToken,
  createProject,
  getCurrentUser,
  getProjects,
  isAuthenticated,
  type Project,
  type UserProfile
} from "../lib/api";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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
      const [userData, projectData] = await Promise.all([getCurrentUser(), getProjects()]);
      setUser(userData);
      setProjects(projectData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    try {
      await createProject(projectName);
      setProjectName("");
      await loadDashboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    }
  }

  if (loading || !user) {
    return <main style={loadingPageStyle}>Loading dashboard...</main>;
  }

  return (
    <AppShell user={user} active="dashboard">
      <section style={heroStyle}>
        <div>
          <p style={eyebrowStyle}>Dashboard</p>
          <h2 style={titleStyle}>Projects grouped by access</h2>
          <p style={copyStyle}>
            {user.role === "member"
              ? "Your dashboard shows only assigned projects."
              : user.role === "PI"
                ? "Your dashboard shows every project in your lab."
                : "Your dashboard shows every project across all labs."}
          </p>
        </div>
      </section>

      {user.role !== "member" ? (
        <section style={panelStyle}>
          <form onSubmit={handleCreateProject} style={formStyle}>
            <input
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="New project name"
              required
              style={inputStyle}
            />
            <button type="submit" style={primaryButtonStyle}>
              Create project
            </button>
          </form>
        </section>
      ) : null}

      {error ? <p style={errorStyle}>{error}</p> : null}

      <section style={projectGridStyle}>
        {projects.length === 0 ? <div style={emptyStyle}>No projects available.</div> : null}
        {projects.map((project) => (
          <Link key={project.id} href={`/projects/${project.id}`} style={projectCardStyle}>
            <p style={projectMetaStyle}>Project #{project.id}</p>
            <h3 style={projectTitleStyle}>{project.name}</h3>
            <p style={projectCopyStyle}>
              Open this project to see its samples and workflow status.
            </p>
          </Link>
        ))}
      </section>
    </AppShell>
  );
}

const loadingPageStyle: CSSProperties = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center"
};

const heroStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: 16,
  marginBottom: 24
};

const eyebrowStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  textTransform: "uppercase",
  letterSpacing: 1.6,
  fontSize: 12,
  fontWeight: 700
};

const titleStyle: CSSProperties = {
  margin: "10px 0 8px",
  fontSize: "clamp(2rem, 5vw, 3.2rem)",
  lineHeight: 1
};

const copyStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)",
  maxWidth: 620
};

const panelStyle: CSSProperties = {
  marginBottom: 24,
  padding: 18,
  borderRadius: 20,
  border: "1px solid var(--line)",
  background: "rgba(255,255,255,0.78)",
  backdropFilter: "blur(10px)"
};

const formStyle: CSSProperties = {
  display: "flex",
  gap: 12,
  flexWrap: "wrap"
};

const inputStyle: CSSProperties = {
  flex: "1 1 280px",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid var(--line)",
  background: "#fff"
};

const primaryButtonStyle: CSSProperties = {
  border: "none",
  borderRadius: 12,
  padding: "12px 18px",
  background: "var(--accent)",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 700
};

const errorStyle: CSSProperties = {
  color: "#b42318"
};

const projectGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: 16
};

const projectCardStyle: CSSProperties = {
  display: "block",
  padding: 20,
  borderRadius: 22,
  background: "var(--panel)",
  border: "1px solid var(--line)",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)"
};

const projectMetaStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  textTransform: "uppercase",
  letterSpacing: 1.3,
  color: "var(--accent)"
};

const projectTitleStyle: CSSProperties = {
  margin: "10px 0 8px",
  fontSize: 24
};

const projectCopyStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)",
  lineHeight: 1.5
};

const emptyStyle: CSSProperties = {
  padding: 24,
  borderRadius: 20,
  border: "1px dashed var(--line)",
  background: "rgba(255,255,255,0.72)",
  color: "var(--muted)"
};
