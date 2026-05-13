"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { isAuthenticated, login, saveToken } from "../../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      const response = await login(email, password);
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
            Enter the workflow console
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">
            Research delivery, project workflow, and sample tracking in one biotech control layer.
            Account provisioning is handled by genomics core admins.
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
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <button type="submit" className="primary-button w-full" disabled={loading}>
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>
        <p className="mt-5 text-sm text-slate-400">Need access? Contact a core facility administrator.</p>
      </section>
    </main>
  );
}
