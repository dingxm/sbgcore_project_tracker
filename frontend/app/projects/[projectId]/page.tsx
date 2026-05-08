"use client";

import type { CSSProperties, FormEvent } from "react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import AppShell from "../../components/AppShell";
import SampleTable from "../../components/SampleTable";
import {
  clearToken,
  createSample,
  deleteSample,
  getCurrentUser,
  getProject,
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
  const [status, setStatus] = useState<SampleStatus>("pending");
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
      await createSample(projectId, sampleName, status);
      setSampleName("");
      setStatus("pending");
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create sample");
    }
  }

  async function handleStatusChange(id: number, nextStatus: SampleStatus) {
    setError("");
    try {
      await updateSample(id, nextStatus);
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update sample");
    }
  }

  async function handleDelete(id: number) {
    setError("");
    try {
      await deleteSample(id);
      await loadProject();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete sample");
    }
  }

  if (loading || !user || !project) {
    return <main style={loadingStyle}>Loading project...</main>;
  }

  return (
    <AppShell user={user} active="project">
      <section style={heroStyle}>
        <div>
          <p style={eyebrowStyle}>Project Detail</p>
          <h2 style={titleStyle}>{project.name}</h2>
          <p style={copyStyle}>
            Review samples in this project and update workflow state where permitted.
          </p>
        </div>
        <Link href="/" style={backLinkStyle}>
          Back to dashboard
        </Link>
      </section>

      {canManage ? (
        <section style={panelStyle}>
          <form onSubmit={handleCreateSample} style={formStyle}>
            <input
              value={sampleName}
              onChange={(event) => setSampleName(event.target.value)}
              placeholder="Sample name"
              required
              style={inputStyle}
            />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as SampleStatus)}
              style={inputStyle}
            >
              <option value="pending">pending</option>
              <option value="processing">processing</option>
              <option value="completed">completed</option>
            </select>
            <button type="submit" style={primaryButtonStyle}>
              Add sample
            </button>
          </form>
        </section>
      ) : null}

      {error ? <p style={errorStyle}>{error}</p> : null}

      <SampleTable
        samples={project.samples}
        canManage={Boolean(canManage)}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </AppShell>
  );
}

const loadingStyle: CSSProperties = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center"
};

const heroStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: 16,
  flexWrap: "wrap",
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
  fontSize: "clamp(2rem, 5vw, 3rem)"
};

const copyStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)",
  maxWidth: 620
};

const backLinkStyle: CSSProperties = {
  padding: "12px 16px",
  borderRadius: 999,
  border: "1px solid var(--line)",
  background: "rgba(255,255,255,0.8)"
};

const panelStyle: CSSProperties = {
  marginBottom: 24,
  padding: 18,
  borderRadius: 20,
  border: "1px solid var(--line)",
  background: "rgba(255,255,255,0.78)"
};

const formStyle: CSSProperties = {
  display: "flex",
  gap: 12,
  flexWrap: "wrap"
};

const inputStyle: CSSProperties = {
  flex: "1 1 220px",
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
