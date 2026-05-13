export type Role = "admin" | "PI" | "member";
export type SampleStatus = "pending" | "processing" | "completed";
export type ProjectStatus =
  | "submitted"
  | "qc"
  | "library_prep"
  | "sequencing"
  | "analysis"
  | "delivered";

export type UserProfile = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string;
  role: Role;
  lab_id: number | null;
  lab_name: string | null;
  pi_name?: string | null;
  institution?: string | null;
};

export type Sample = {
  id: number;
  name: string;
  status: SampleStatus;
  project_id: number;
  created_at: string;
};

export type ProjectMember = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string;
  role: Role;
  lab_id: number | null;
  lab_name: string | null;
  pi_name?: string | null;
  institution?: string | null;
};

export type Project = {
  id: number;
  name: string;
  lab_id: number;
  project_type: string | null;
  status: ProjectStatus;
  eta: string | null;
  notes: string | null;
  progress: number;
  eta_days: number;
  members: ProjectMember[];
};

export type ProjectDetail = Project & {
  samples: Sample[];
};

export type CreateProjectPayload = {
  name: string;
  labId?: number | null;
  projectType?: string;
  status: ProjectStatus;
  eta?: string;
  notes?: string;
  memberIds?: number[];
};

export type Lab = {
  id: number;
  lab_name: string;
  pi_name: string | null;
  institution: string | null;
  is_active: boolean;
  members: ProjectMember[];
  projects: Project[];
};

export type CreateLabPayload = {
  labName: string;
  institution: string;
  piFirstName: string;
  piLastName: string;
  piEmail: string;
  piPassword: string;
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

export function getUserDisplayName(user: {
  first_name?: string | null;
  last_name?: string | null;
  email: string;
}) {
  const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
  return fullName || user.email;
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
  const body = new URLSearchParams();
  body.set("username", email);
  body.set("password", password);

  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: body.toString(),
    cache: "no-store"
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || "Request failed");
  }

  return response.json() as Promise<{ access_token: string; token_type: string }>;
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

export async function getLabUsers() {
  return request<ProjectMember[]>("/auth/users");
}

export async function getLabs() {
  return request<Lab[]>("/labs");
}

export async function getLab(labId: number) {
  return request<Lab>(`/labs/${labId}`);
}

export async function createLab(payload: CreateLabPayload) {
  return request<Lab>("/labs", {
    method: "POST",
    body: JSON.stringify({
      lab_name: payload.labName,
      institution: payload.institution || null,
      pi_first_name: payload.piFirstName,
      pi_last_name: payload.piLastName,
      pi_email: payload.piEmail,
      pi_password: payload.piPassword
    })
  });
}

export async function archiveLab(labId: number) {
  return request<Lab>(`/labs/${labId}/archive`, {
    method: "POST"
  });
}

export async function createLabUser(
  labId: number,
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  role: Role
) {
  return request<ProjectMember>(`/labs/${labId}/users`, {
    method: "POST",
    body: JSON.stringify({
      first_name: firstName || null,
      last_name: lastName || null,
      email,
      password,
      role
    })
  });
}

export async function getProjects() {
  return request<Project[]>("/projects");
}

export async function getProject(projectId: number) {
  return request<ProjectDetail>(`/projects/${projectId}`);
}

export async function createUser(
  firstName: string,
  lastName: string,
  email: string,
  password: string,
  role: Role,
  labId: number | null
) {
  return request<ProjectMember>("/auth/users", {
    method: "POST",
    body: JSON.stringify({
      first_name: firstName || null,
      last_name: lastName || null,
      email,
      password,
      role,
      lab_id: labId
    })
  });
}

export async function updateUserAssignment(
  userId: number,
  payload: { lab_id?: number | null; role?: Role }
) {
  return request<ProjectMember>(`/auth/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export async function createProject(payload: CreateProjectPayload) {
  return request<Project>("/projects", {
    method: "POST",
    body: JSON.stringify({
      name: payload.name,
      lab_id: payload.labId ?? null,
      project_type: payload.projectType || null,
      status: payload.status,
      eta: payload.eta || null,
      notes: payload.notes || null,
      member_ids: payload.memberIds ?? []
    })
  });
}

export async function createSample(projectId: number, name: string, status: SampleStatus) {
  return request<Sample>(`/projects/${projectId}/samples`, {
    method: "POST",
    body: JSON.stringify({ name, status })
  });
}

export async function getProjectSamples(projectId: number) {
  return request<Sample[]>(`/projects/${projectId}/samples`);
}

export async function updateSample(projectId: number, sampleId: number, status: SampleStatus) {
  return request<Sample>(`/projects/${projectId}/samples/${sampleId}`, {
    method: "PUT",
    body: JSON.stringify({ status })
  });
}

export async function deleteSample(projectId: number, sampleId: number) {
  return request<void>(`/projects/${projectId}/samples/${sampleId}`, { method: "DELETE" });
}
