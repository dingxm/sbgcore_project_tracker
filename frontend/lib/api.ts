export type Role = "admin" | "PI" | "member";
export type SampleStatus = "pending" | "processing" | "completed";

export type UserProfile = {
  id: number;
  email: string;
  role: Role;
  lab_id: number | null;
  lab_name: string | null;
};

export type Sample = {
  id: number;
  name: string;
  status: SampleStatus;
  project_id: number;
  created_at: string;
};

export type Project = {
  id: number;
  name: string;
  lab_id: number;
};

export type ProjectDetail = Project & {
  samples: Sample[];
};

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const TOKEN_KEY = "token";

function getToken() {
  if (typeof window === "undefined") {
    return null;
  }
  return window.localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated() {
  return Boolean(getToken());
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");

  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }

  if (response.status === 204) {
    return null as T;
  }

  return response.json();
}

export async function login(email: string, password: string) {
  return request<{ access_token: string; token_type: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function register(email: string, password: string, labName: string, role: Role) {
  return request<{ access_token: string; token_type: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, lab_name: labName, role })
  });
}

export async function getCurrentUser() {
  return request<UserProfile>("/auth/me");
}

export async function getProjects() {
  return request<Project[]>("/projects");
}

export async function getProject(projectId: number) {
  return request<ProjectDetail>(`/projects/${projectId}`);
}

export async function createProject(name: string) {
  return request<Project>("/projects", {
    method: "POST",
    body: JSON.stringify({ name })
  });
}

export async function createSample(projectId: number, name: string, status: SampleStatus) {
  return request<Sample>("/samples", {
    method: "POST",
    body: JSON.stringify({ project_id: projectId, name, status })
  });
}

export async function updateSample(id: number, status: SampleStatus) {
  return request<Sample>(`/samples/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status })
  });
}

export async function deleteSample(id: number) {
  return request<void>(`/samples/${id}`, { method: "DELETE" });
}
