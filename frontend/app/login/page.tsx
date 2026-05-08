"use client";

import type { CSSProperties, FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { isAuthenticated, login, register, saveToken, type Role } from "../../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [labName, setLabName] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace("/");
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response =
        mode === "login"
          ? await login(email, password)
          : await register(email, password, labName, role);
      saveToken(response.access_token);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={pageStyle}>
      <section style={cardStyle}>
        <div style={headerStyle}>
          <p style={eyebrowStyle}>SC2 Core Tracking</p>
          <h1 style={titleStyle}>{mode === "login" ? "Sign in" : "Join or create a lab"}</h1>
          <p style={subtleStyle}>Register into a lab workspace with a simple role-based model.</p>
        </div>

        <form onSubmit={handleSubmit} style={formStyle}>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            required
            style={inputStyle}
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            required
            style={inputStyle}
          />
          {mode === "register" ? (
            <>
              <input
                value={labName}
                onChange={(event) => setLabName(event.target.value)}
                placeholder="Lab name"
                required
                style={inputStyle}
              />
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                style={inputStyle}
              >
                <option value="member">member</option>
                <option value="PI">PI</option>
                <option value="admin">admin</option>
              </select>
            </>
          ) : null}
          {error ? <p style={errorStyle}>{error}</p> : null}
          <button type="submit" style={buttonStyle} disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          style={toggleStyle}
        >
          {mode === "login" ? "Need an account? Register" : "Already registered? Login"}
        </button>
      </section>
    </main>
  );
}

const pageStyle: CSSProperties = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: 24
};

const cardStyle: CSSProperties = {
  width: "100%",
  maxWidth: 440,
  background: "var(--panel)",
  border: "1px solid var(--line)",
  borderRadius: 24,
  padding: 28,
  boxShadow: "0 20px 60px rgba(15, 23, 42, 0.08)"
};

const headerStyle: CSSProperties = {
  marginBottom: 22
};

const eyebrowStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 1.4,
  textTransform: "uppercase",
  color: "var(--accent)"
};

const titleStyle: CSSProperties = {
  margin: "8px 0",
  fontSize: 30
};

const subtleStyle: CSSProperties = {
  margin: 0,
  color: "var(--muted)"
};

const formStyle: CSSProperties = {
  display: "grid",
  gap: 12
};

const inputStyle: CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid var(--line)",
  background: "#fff"
};

const buttonStyle: CSSProperties = {
  border: "none",
  borderRadius: 12,
  padding: "12px 14px",
  background: "var(--accent)",
  color: "#fff",
  cursor: "pointer",
  fontWeight: 700
};

const toggleStyle: CSSProperties = {
  marginTop: 16,
  border: "none",
  background: "transparent",
  color: "var(--accent-dark)",
  cursor: "pointer",
  padding: 0
};

const errorStyle: CSSProperties = {
  margin: 0,
  color: "#b42318",
  fontSize: 14
};
