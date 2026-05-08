"use client";

import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

import { clearToken, type UserProfile } from "../../lib/api";

type Props = {
  user: UserProfile;
  children: ReactNode;
  active: "dashboard" | "project";
};

export default function AppShell({ user, children, active }: Props) {
  const accessLabel =
    user.role === "admin"
      ? "All labs"
      : user.role === "PI"
        ? "Lab projects"
        : "Assigned projects";

  return (
    <main style={pageStyle}>
      <header style={headerStyle}>
        <div>
          <p style={eyebrowStyle}>{user.lab_name || "Research Lab"}</p>
          <h1 style={titleStyle}>SC2 Sample Tracking</h1>
        </div>
        <div style={navStyle}>
          <Link href="/" style={active === "dashboard" ? activeLinkStyle : linkStyle}>
            Dashboard
          </Link>
          <span style={badgeStyle}>{user.role}</span>
          <span style={accessStyle}>{accessLabel}</span>
          <button
            type="button"
            onClick={() => {
              clearToken();
              window.location.href = "/login";
            }}
            style={logoutStyle}
          >
            Logout
          </button>
        </div>
      </header>
      {children}
    </main>
  );
}

const pageStyle: CSSProperties = {
  maxWidth: 1120,
  margin: "0 auto",
  padding: "32px 20px 64px"
};

const headerStyle: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 16,
  flexWrap: "wrap",
  marginBottom: 28
};

const eyebrowStyle: CSSProperties = {
  margin: 0,
  color: "var(--accent)",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 1.4,
  textTransform: "uppercase"
};

const titleStyle: CSSProperties = {
  margin: "8px 0 0",
  fontSize: "clamp(1.9rem, 4vw, 3rem)"
};

const navStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 10,
  flexWrap: "wrap"
};

const linkStyle: CSSProperties = {
  padding: "10px 14px",
  borderRadius: 999,
  border: "1px solid var(--line)",
  background: "rgba(255,255,255,0.8)"
};

const activeLinkStyle: CSSProperties = {
  ...linkStyle,
  background: "var(--accent)",
  color: "#fff",
  borderColor: "var(--accent)"
};

const badgeStyle: CSSProperties = {
  padding: "8px 12px",
  borderRadius: 999,
  background: "rgba(31, 111, 235, 0.14)",
  color: "var(--accent)",
  fontWeight: 700
};

const accessStyle: CSSProperties = {
  color: "var(--muted)",
  fontSize: 14
};

const logoutStyle: CSSProperties = {
  border: "1px solid var(--line)",
  borderRadius: 999,
  padding: "10px 14px",
  background: "#fff",
  cursor: "pointer"
};
