"use client";

import type { FormEvent } from "react";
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
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <section className="glass-panel w-full max-w-xl p-6 shadow-glow md:p-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-biotech-300">
            SC2 Core Tracking
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-white md:text-4xl">
            {mode === "login" ? "Enter the workflow console" : "Create your lab workspace"}
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
            Research delivery, project workflow, and sample tracking in one biotech control layer.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Email"
            required
            className="field"
          />
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Password"
            required
            className="field"
          />
          {mode === "register" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={labName}
                onChange={(event) => setLabName(event.target.value)}
                placeholder="Lab name"
                required
                className="field"
              />
              <select
                value={role}
                onChange={(event) => setRole(event.target.value as Role)}
                className="field"
              >
                <option value="member">member</option>
                <option value="PI">PI</option>
                <option value="admin">admin</option>
              </select>
            </div>
          ) : null}
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <button type="submit" className="primary-button w-full" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className="mt-5 text-sm font-medium text-biotech-300"
        >
          {mode === "login" ? "Need an account? Register" : "Already registered? Login"}
        </button>
      </section>
    </main>
  );
}
