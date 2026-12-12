import type {
  AdminUser,
  Inquiry,
  InquiryCounts,
  InquiryStatus,
  ProjectItem,
  SiteSettings,
  StatsOverview,
} from './types';

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
export const SITE_URL = import.meta.env.VITE_FRONTEND_URL || 'http://localhost:3000';

const TOKEN_KEY = 'eicad_admin_token';

export const session = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Fired when the API rejects the token: the app returns to the sign-in screen. */
export const SESSION_EXPIRED = 'eicad:session-expired';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init: RequestInit = {}, auth = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const token = session.get();
  if (auth && token) headers.set('Authorization', `Bearer ${token}`);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError('Cannot reach the server. Check that the backend is running.', 0);
  }

  if (res.status === 401 && auth && token) {
    session.clear();
    window.dispatchEvent(new Event(SESSION_EXPIRED));
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = Array.isArray(body.message) ? body.message.join('. ') : body.message;
    throw new ApiError(message || `Request failed (${res.status})`, res.status);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const json = (body: unknown) => JSON.stringify(body);

export const api = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: AdminUser }>('/api/auth/login', { method: 'POST', body: json({ email, password }) }, false),
  me: () => request<AdminUser>('/api/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ accessToken: string; user: AdminUser }>('/api/auth/password', {
      method: 'PATCH',
      body: json({ currentPassword, newPassword }),
    }),
  updateProfile: (body: { name: string; email: string; currentPassword?: string }) =>
    request<{ accessToken: string; user: AdminUser }>('/api/auth/profile', { method: 'PATCH', body: json(body) }),
  signOutEverywhere: () => request<{ accessToken: string }>('/api/auth/sign-out-everywhere', { method: 'POST' }),

  projects: () => request<ProjectItem[]>('/api/projects', {}, false),
  project: (id: string) => request<ProjectItem>(`/api/projects/${encodeURIComponent(id)}`, {}, false),
  createProject: (body: Partial<ProjectItem>) => request<ProjectItem>('/api/projects', { method: 'POST', body: json(body) }),
  updateProject: (id: string, body: Partial<ProjectItem>) =>
    request<ProjectItem>(`/api/projects/${id}`, { method: 'PATCH', body: json(body) }),
  deleteProject: (id: string) => request<{ deleted: boolean }>(`/api/projects/${id}`, { method: 'DELETE' }),
  reorderProjects: (ids: string[]) => request<{ updated: number }>('/api/projects/reorder', { method: 'PATCH', body: json({ ids }) }),

  upload: (files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    return request<Array<{ url: string }>>('/api/uploads/multiple', { method: 'POST', body: form });
  },

  inquiries: (status: string, q: string) =>
    request<Inquiry[]>(`/api/inquiries?status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`),
  inquiryCounts: () => request<InquiryCounts>('/api/inquiries/counts'),
  updateInquiry: (id: string, body: { status?: InquiryStatus; note?: string }) =>
    request<Inquiry>(`/api/inquiries/${id}`, { method: 'PATCH', body: json(body) }),
  deleteInquiry: (id: string) => request<{ deleted: boolean }>(`/api/inquiries/${id}`, { method: 'DELETE' }),

  settings: () => request<SiteSettings>('/api/settings', {}, false),
  saveSettings: (body: SiteSettings) => {
    // The server owns updatedAt
    const { updatedAt: _ignored, ...data } = body;
    return request<SiteSettings>('/api/settings', { method: 'PUT', body: json(data) });
  },

  stats: () => request<StatsOverview>('/api/stats/overview'),
};

/** Turns stored paths into something the browser can load. */
export function mediaUrl(url: string | null | undefined): string {
  if (!url) return '';
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
  if (url.startsWith('/')) return `${SITE_URL}${url}`;
  return url;
}

export const isVideo = (url: string) => /\.(mp4|webm|mov|ogv|ogg)(\?|$)/i.test(url) || /\/video\/upload\//.test(url);
