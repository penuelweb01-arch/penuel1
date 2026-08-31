// API client.
// ----------------------------------------------------------------------
// Responsibilities:
//   * resolve the backend URL from build-time configuration
//   * attach the access token to protected calls
//   * transparently refresh an expired access token once, then retry
//   * expose a single `demoMode` flag used by the admin UI
//
// A custom API URL can be supplied for split hosting; production Render uses
// the same-origin /api default.

const META_API =
  typeof document !== "undefined"
    ? document.querySelector('meta[name="api-base"]')?.getAttribute("content") ?? ""
    : "";

const ENV_API = (import.meta.env?.VITE_API_URL as string | undefined) ?? "";

// Production is served by the same Render web service as the API, so a
// relative /api URL works automatically on both the Render hostname and the
// custom domain. VITE_API_URL remains available for local/separate hosting.
export const API_BASE = (ENV_API || META_API || "/api").replace(/\/$/, "");

/**
 * Demo mode is only enabled when a caller explicitly clears the API base
 * through the existing preview mechanism. Production always has /api.
 */
export const demoMode = (): boolean => API_BASE === "";

const ACCESS_KEY = "pnc.session";
const REFRESH_KEY = "pnc.refresh";

type Session = { accessToken?: string; admin?: { email: string; name: string; role: string } };

function readSession(): Session {
  try {
    return JSON.parse(sessionStorage.getItem(ACCESS_KEY) || "{}");
  } catch {
    return {};
  }
}

function writeSession(s: Session) {
  // sessionStorage (not localStorage): the token dies with the browser tab,
  // which shortens the window for token theft on shared computers.
  sessionStorage.setItem(ACCESS_KEY, JSON.stringify(s));
}

function clearSession() {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = sessionStorage.getItem(REFRESH_KEY);
  if (!refreshToken || !API_BASE) return false;
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    const current = readSession();
    writeSession({ ...current, accessToken: data.accessToken });
    sessionStorage.setItem(REFRESH_KEY, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  if (!API_BASE) throw new Error("OFFLINE");

  const { accessToken } = readSession();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...(init.headers || {}),
    },
  });

  // One silent refresh-and-retry on expiry.
  if (res.status === 401 && retry && sessionStorage.getItem(REFRESH_KEY)) {
    if (await refreshAccessToken()) return request<T>(path, init, false);
    clearSession();
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || "Request failed.");
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  // ---------- session ----------
  async login(email: string, password: string) {
    const data = await request<{
      accessToken: string;
      refreshToken: string;
      admin: { email: string; name: string; role: string };
    }>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    writeSession({ accessToken: data.accessToken, admin: data.admin });
    sessionStorage.setItem(REFRESH_KEY, data.refreshToken);
    return data;
  },

  /** Used only when no backend is configured, so the panel can be previewed. */
  startDemoSession() {
    writeSession({
      accessToken: "",
      admin: { email: "preview@local", name: "Preview User", role: "super_admin" },
    });
  },

  async logout() {
    try {
      if (API_BASE) await request("/auth/logout", { method: "POST" }, false);
    } catch {
      /* revoking server-side is best-effort; the local session goes regardless */
    }
    clearSession();
  },

  me() {
    return readSession().admin ?? null;
  },

  // ---------- dashboard ----------
  dashboard: () => request<Record<string, number>>("/admin/dashboard"),

  // ---------- messages ----------
  messages: async () => (await request<{ data: any[] }>("/admin/messages")).data,
  markMessageRead: (id: string) => request(`/admin/messages/${id}/read`, { method: "PATCH" }),
  deleteMessage: (id: string) => request(`/admin/messages/${id}`, { method: "DELETE" }),

  // ---------- sermons ----------
  sermons: () => request<any[]>("/admin/sermons"),
  addSermon: (d: any) => request("/admin/sermons", { method: "POST", body: JSON.stringify(d) }),
  updateSermon: (id: string, d: any) =>
    request(`/admin/sermons/${id}`, { method: "PATCH", body: JSON.stringify(d) }),
  deleteSermon: (id: string) => request(`/admin/sermons/${id}`, { method: "DELETE" }),

  // ---------- events ----------
  events: () => request<any[]>("/admin/events"),
  addEvent: (d: any) => request("/admin/events", { method: "POST", body: JSON.stringify(d) }),
  updateEvent: (id: string, d: any) =>
    request(`/admin/events/${id}`, { method: "PATCH", body: JSON.stringify(d) }),
  deleteEvent: (id: string) => request(`/admin/events/${id}`, { method: "DELETE" }),

  // ---------- announcements ----------
  announcements: () => request<any[]>("/admin/announcements"),
  addAnnouncement: (d: any) =>
    request("/admin/announcements", { method: "POST", body: JSON.stringify(d) }),
  updateAnnouncement: (id: string, d: any) =>
    request(`/admin/announcements/${id}`, { method: "PATCH", body: JSON.stringify(d) }),
  deleteAnnouncement: (id: string) =>
    request(`/admin/announcements/${id}`, { method: "DELETE" }),

  // ---------- public ----------
  publicSermons: () => request<any[]>("/sermons"),
  publicEvents: () => request<any[]>("/events-and-announcements"),
  contactForm: (payload: Record<string, unknown>) =>
    request<{ reference: string }>("/contact", { method: "POST", body: JSON.stringify(payload) }),
};
