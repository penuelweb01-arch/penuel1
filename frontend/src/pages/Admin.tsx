import { useEffect, useState, type FormEvent } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../components/Icons";
import { Link, navigate, ROUTES } from "../lib/router";
import { api } from "../services/api";
import * as localDb from "../services/localDb";

type AdminUser = { email: string; name: string; role: string } | null;
type Tab = "dashboard" | "messages" | "sermons" | "events" | "announcements";

export default function Admin() {
  const [admin, setAdmin] = useState<AdminUser>(null);
  const [tab, setTab] = useState<Tab>("messages");
  const [messages, setMessages] = useState<any[]>([]);
  const [sermons, setSermons] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Forms modal / inline state
  const [showSermonModal, setShowSermonModal] = useState(false);
  const [editingSermon, setEditingSermon] = useState<any | null>(null);
  const [sermonForm, setSermonForm] = useState({ day: "15", month: "JUL", title: "", scripture: "", preacher: "" });

  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any | null>(null);
  const [eventForm, setEventForm] = useState({ day: "15", month: "JUL", title: "", time: "18:00 – 20:00", type: "Upcoming Event", detail: "" });

  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<any | null>(null);
  const [announcementForm, setAnnouncementForm] = useState({ day: "20", month: "JUL", title: "", time: "10:00 AM", type: "Announcement", detail: "" });

  const [msgFilter, setMsgFilter] = useState<"all" | "unread">("all");

  useEffect(() => {
    (async () => {
      await localDb.seedDemoIfEmpty();
      const me = await api.me();
      if (!me) {
        navigate(ROUTES.login);
        return;
      }
      setAdmin(me);
      await refreshAll();
    })();
  }, []);

  async function refreshAll() {
    setLoading(true);
    await Promise.all([loadDashboard(), loadMessages(), loadSermons(), loadEvents(), loadAnnouncements()]);
    setLoading(false);
  }

  async function loadDashboard() {
    try {
      const s = await api.dashboard();
      setStats(s);
    } catch {
      const msgs = await localDb.listMessages();
      const serms = await localDb.listSermons();
      const evs = await localDb.listEvents();
      const anns = await localDb.listAnnouncements();
      setStats({
        contacts: msgs.length,
        sermons: serms.length,
        events: evs.length,
        announcements: anns.length,
        unreadContacts: msgs.filter((m) => !m.read).length,
      });
    }
  }

  async function loadMessages() {
    try {
      const data = await api.messages();
      setMessages(data);
    } catch {
      const data = await localDb.listMessages();
      setMessages(data.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    }
  }

  async function loadSermons() {
    try {
      const data = await api.sermons();
      setSermons(data);
    } catch {
      const data = await localDb.listSermons();
      setSermons(data.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")));
    }
  }

  async function loadEvents() {
    try {
      const data = await api.events();
      setEvents(data);
    } catch {
      const data = await localDb.listEvents();
      setEvents(data.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")));
    }
  }

  async function loadAnnouncements() {
    try {
      const data = await api.announcements();
      setAnnouncements(data);
    } catch {
      const data = await localDb.listAnnouncements();
      setAnnouncements(data.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")));
    }
  }

  // ---------- Messages Handlers ----------

  async function markRead(id: string) {
    try {
      await api.markMessageRead(id);
    } catch {
      await localDb.markMessageRead(id);
    }
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
    loadDashboard();
  }

  async function removeMessage(id: string) {
    if (!confirm("Delete this received message?")) return;
    try {
      await api.deleteMessage(id);
    } catch {
      await localDb.deleteMessage(id);
    }
    setMessages((prev) => prev.filter((m) => m.id !== id));
    loadDashboard();
  }

  // ---------- Sermons Handlers ----------

  function openNewSermon() {
    setEditingSermon(null);
    setSermonForm({ day: "15", month: "JUL", title: "", scripture: "", preacher: "Pastor Emmanuel Okafor" });
    setShowSermonModal(true);
  }

  function openEditSermon(s: any) {
    setEditingSermon(s);
    setSermonForm({
      day: String(s.day || "15"),
      month: s.month || "JUL",
      title: s.title || "",
      scripture: s.scripture || "",
      preacher: s.preacher || "",
    });
    setShowSermonModal(true);
  }

  async function saveSermon(e: FormEvent) {
    e.preventDefault();
    const payload = {
      day: Number(sermonForm.day) || 1,
      month: sermonForm.month.toUpperCase(),
      title: sermonForm.title,
      scripture: sermonForm.scripture,
      preacher: sermonForm.preacher,
    };
    if (editingSermon) {
      try {
        await api.updateSermon(editingSermon.id, payload);
      } catch {
        await localDb.updateSermon(editingSermon.id, payload);
      }
    } else {
      try {
        await api.addSermon(payload);
      } catch {
        await localDb.addSermon(payload);
      }
    }
    setShowSermonModal(false);
    await loadSermons();
  }

  async function removeSermon(id: string) {
    if (!confirm("Delete this sermon from recent sermons?")) return;
    try {
      await api.deleteSermon(id);
    } catch {
      await localDb.deleteSermon(id);
    }
    await loadSermons();
  }

  // ---------- Events Handlers ----------

  function openNewEvent() {
    setEditingEvent(null);
    setEventForm({ day: "15", month: "JUL", title: "", time: "18:00 – 21:00", type: "Upcoming Event", detail: "" });
    setShowEventModal(true);
  }

  function openEditEvent(ev: any) {
    setEditingEvent(ev);
    setEventForm({
      day: String(ev.day || "15"),
      month: ev.month || "JUL",
      title: ev.title || "",
      time: ev.time || "18:00 – 21:00",
      type: ev.type || "Upcoming Event",
      detail: ev.detail || "",
    });
    setShowEventModal(true);
  }

  async function saveEvent(e: FormEvent) {
    e.preventDefault();
    const payload = {
      day: eventForm.day,
      month: eventForm.month.toUpperCase(),
      title: eventForm.title,
      time: eventForm.time,
      type: eventForm.type || "Upcoming Event",
      detail: eventForm.detail,
    };
    if (editingEvent) {
      try {
        await api.updateEvent(editingEvent.id, payload);
      } catch {
        await localDb.updateEvent(editingEvent.id, payload);
      }
    } else {
      try {
        await api.addEvent(payload);
      } catch {
        await localDb.addEvent(payload);
      }
    }
    setShowEventModal(false);
    await loadEvents();
  }

  async function removeEvent(id: string) {
    if (!confirm("Delete this upcoming event?")) return;
    try {
      await api.deleteEvent(id);
    } catch {
      await localDb.deleteEvent(id);
    }
    await loadEvents();
  }

  // ---------- Announcements Handlers ----------

  function openNewAnnouncement() {
    setEditingAnnouncement(null);
    setAnnouncementForm({ day: "20", month: "JUL", title: "", time: "10:00 AM", type: "Announcement", detail: "" });
    setShowAnnouncementModal(true);
  }

  function openEditAnnouncement(an: any) {
    setEditingAnnouncement(an);
    setAnnouncementForm({
      day: String(an.day || "20"),
      month: an.month || "JUL",
      title: an.title || "",
      time: an.time || "10:00 AM",
      type: an.type || "Announcement",
      detail: an.detail || "",
    });
    setShowAnnouncementModal(true);
  }

  async function saveAnnouncement(e: FormEvent) {
    e.preventDefault();
    const payload = {
      day: announcementForm.day,
      month: announcementForm.month.toUpperCase(),
      title: announcementForm.title,
      time: announcementForm.time,
      type: announcementForm.type || "Announcement",
      detail: announcementForm.detail,
    };
    if (editingAnnouncement) {
      try {
        await api.updateAnnouncement(editingAnnouncement.id, payload);
      } catch {
        await localDb.updateAnnouncement(editingAnnouncement.id, payload);
      }
    } else {
      try {
        await api.addAnnouncement(payload);
      } catch {
        await localDb.addAnnouncement(payload);
      }
    }
    setShowAnnouncementModal(false);
    await loadAnnouncements();
  }

  async function removeAnnouncement(id: string) {
    if (!confirm("Delete this announcement?")) return;
    try {
      await api.deleteAnnouncement(id);
    } catch {
      await localDb.deleteAnnouncement(id);
    }
    await loadAnnouncements();
  }

  async function logout() {
    await api.logout();
    navigate(ROUTES.login);
  }

  if (!admin) return null;

  const filteredMessages = messages.filter((m) => (msgFilter === "unread" ? !m.read : true));

  return (
    <section className="min-h-[90svh] bg-parchment-2">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* top header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-6">
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.3em] text-gold-deep">
              Penuel Church Admin Panel
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              Management Dashboard
            </h1>
            <p className="mt-1 text-sm text-stone">
              Signed in as <span className="font-semibold text-ink">{admin.name}</span> ({admin.email})
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to={ROUTES.database} className="btn btn-ghost-dark !text-[0.68rem]">
              <Icon name="book" className="h-4 w-4" /> Database
            </Link>
            <Link to={ROUTES.home} className="btn btn-ghost-dark !text-[0.68rem]">
              View Website
            </Link>
            <button onClick={logout} className="btn btn-ghost-dark !text-[0.68rem]">
              Sign Out
            </button>
          </div>
        </div>

        {/* nav tabs */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "messages", label: `Received Messages (${messages.filter((m) => !m.read).length} unread)` },
            { id: "sermons", label: `Recent Sermons (${sermons.length})` },
            { id: "events", label: `Upcoming Events (${events.length})` },
            { id: "announcements", label: `Announcements (${announcements.length})` },
            { id: "dashboard", label: "Overview Stats" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as Tab)}
              className={cn(
                "border px-4 py-2.5 text-[0.72rem] font-bold uppercase tracking-[0.2em] transition-colors",
                tab === t.id
                  ? "border-gold-deep bg-gold-deep text-parchment shadow-sm"
                  : "border-ink/20 bg-parchment text-stone hover:border-gold-deep hover:text-gold-deep"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* tab contents */}
        <div className="mt-8">
          {/* Dashboard Tab */}
          {tab === "dashboard" && stats && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard icon="mail" label="Messages Received" value={stats.contacts || messages.length} accent={stats.unreadContacts > 0} />
              <StatCard icon="note" label="Recent Sermons" value={sermons.length} />
              <StatCard icon="clock" label="Upcoming Events" value={events.length} />
              <StatCard icon="radio" label="Announcements" value={announcements.length} />
            </div>
          )}

          {/* Messages Tab */}
          {tab === "messages" && (
            <div>
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-ink/10 pb-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setMsgFilter("all")}
                    className={cn(
                      "px-3 py-1 text-xs font-bold uppercase tracking-wider",
                      msgFilter === "all" ? "bg-ink text-parchment" : "bg-parchment text-stone hover:bg-parchment-2"
                    )}
                  >
                    All Messages ({messages.length})
                  </button>
                  <button
                    onClick={() => setMsgFilter("unread")}
                    className={cn(
                      "px-3 py-1 text-xs font-bold uppercase tracking-wider",
                      msgFilter === "unread" ? "bg-oxblood text-parchment" : "bg-parchment text-stone hover:bg-parchment-2"
                    )}
                  >
                    Unread ({messages.filter((m) => !m.read).length})
                  </button>
                </div>
                <button onClick={loadMessages} className="text-xs font-bold uppercase tracking-wider text-gold-deep hover:underline">
                  Refresh Messages
                </button>
              </div>

              {filteredMessages.length === 0 && (
                <div className="border border-ink/15 bg-parchment p-10 text-center text-stone">
                  <Icon name="mail" className="mx-auto h-8 w-8 text-stone/40" />
                  <p className="mt-2 text-sm font-semibold">No messages in this view.</p>
                  <p className="mt-1 text-xs text-stone/70">When visitors write through the Contact form on the website, their messages arrive here.</p>
                </div>
              )}

              <div className="space-y-3">
                {filteredMessages.map((m) => (
                  <article
                    key={m.id}
                    className={cn(
                      "border bg-parchment p-5 transition-shadow",
                      m.read ? "border-ink/15 opacity-85" : "border-gold-deep bg-parchment-2/40 shadow-sm"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-display text-lg font-bold text-ink">{m.name}</span>
                          {!m.read && (
                            <span className="bg-oxblood px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-widest text-parchment">
                              NEW UNREAD
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-stone">
                          {m.email} · <span className="font-semibold text-gold-deep">{m.subject || "General"}</span>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {!m.read && (
                          <button onClick={() => markRead(m.id)} className="btn btn-ghost-dark !px-3 !py-1.5 !text-[0.65rem]">
                            Mark as Read
                          </button>
                        )}
                        <button onClick={() => removeMessage(m.id)} className="btn btn-ghost-dark !px-3 !py-1.5 !text-[0.65rem] text-oxblood hover:border-oxblood">
                          Delete
                        </button>
                      </div>
                    </div>
                    <p className="mt-3.5 whitespace-pre-wrap border-t border-ink/10 pt-3 text-sm leading-relaxed text-stone">
                      {m.message}
                    </p>
                    <p className="mt-3 text-[0.68rem] text-stone/60">
                      Received: {new Date(m.createdAt).toLocaleString()}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Sermons Tab */}
          {tab === "sermons" && (
            <div>
              <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-stone">Manage Recent Sermons Section</p>
                <button onClick={openNewSermon} className="btn btn-gold !px-4 !py-2 !text-[0.7rem]">
                  + Add New Sermon
                </button>
              </div>

              {sermons.length === 0 && (
                <p className="border border-ink/15 bg-parchment p-10 text-center text-stone">
                  No sermons listed. Click "+ Add New Sermon" to publish one to the Home page.
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sermons.map((s) => (
                  <article key={s.id} className="flex flex-col justify-between border border-ink/15 bg-parchment p-4">
                    <div>
                      <div className="flex items-baseline justify-between border-b border-ink/10 pb-2">
                        <span className="font-display text-2xl font-bold text-gold-deep">{s.day} {s.month}</span>
                        <span className="text-xs italic text-stone">{s.scripture}</span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-ink">{s.title}</h3>
                      <p className="mt-1 text-xs text-stone">Preacher: {s.preacher}</p>
                    </div>
                    <div className="mt-4 flex justify-end gap-2 border-t border-ink/10 pt-3">
                      <button onClick={() => openEditSermon(s)} className="btn btn-ghost-dark !px-3 !py-1 !text-[0.65rem]">
                        Edit
                      </button>
                      <button onClick={() => removeSermon(s.id)} className="btn btn-ghost-dark !px-3 !py-1 !text-[0.65rem] text-oxblood hover:border-oxblood">
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Events Tab */}
          {tab === "events" && (
            <div>
              <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-stone">Manage Upcoming Events Section</p>
                <button onClick={openNewEvent} className="btn btn-gold !px-4 !py-2 !text-[0.7rem]">
                  + Add Upcoming Event
                </button>
              </div>

              {events.length === 0 && (
                <p className="border border-ink/15 bg-parchment p-10 text-center text-stone">
                  No upcoming events listed. Click "+ Add Upcoming Event" to publish one to the Home page.
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {events.map((ev) => (
                  <article key={ev.id} className="flex flex-col justify-between border border-ink/15 bg-parchment p-4">
                    <div>
                      <div className="flex items-center justify-between border-b border-ink/10 pb-2">
                        <span className="font-display text-base font-bold text-gold-deep">{ev.day} {ev.month}</span>
                        <span className="border border-gold-deep/30 bg-gold-deep/10 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wider text-gold-deep">
                          {ev.type || "Upcoming Event"}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-ink">{ev.title}</h3>
                      <p className="mt-1 text-xs font-semibold text-stone">Time: {ev.time}</p>
                      <p className="mt-1.5 text-xs text-stone/80">{ev.detail}</p>
                    </div>
                    <div className="mt-4 flex justify-end gap-2 border-t border-ink/10 pt-3">
                      <button onClick={() => openEditEvent(ev)} className="btn btn-ghost-dark !px-3 !py-1 !text-[0.65rem]">
                        Edit
                      </button>
                      <button onClick={() => removeEvent(ev.id)} className="btn btn-ghost-dark !px-3 !py-1 !text-[0.65rem] text-oxblood hover:border-oxblood">
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Announcements Tab */}
          {tab === "announcements" && (
            <div>
              <div className="mb-5 flex items-center justify-between border-b border-ink/10 pb-3">
                <p className="text-xs font-bold uppercase tracking-wider text-stone">Manage Announcement Section</p>
                <button onClick={openNewAnnouncement} className="btn btn-gold !px-4 !py-2 !text-[0.7rem]">
                  + Add Announcement
                </button>
              </div>

              {announcements.length === 0 && (
                <p className="border border-ink/15 bg-parchment p-10 text-center text-stone">
                  No announcements listed. Click "+ Add Announcement" to publish one to the Home page.
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {announcements.map((an) => (
                  <article key={an.id} className="flex flex-col justify-between border border-ink/15 bg-parchment p-4">
                    <div>
                      <div className="flex items-center justify-between border-b border-ink/10 pb-2">
                        <span className="font-display text-base font-bold text-gold-deep">{an.day} {an.month}</span>
                        <span className="border border-gold-deep/30 bg-gold-deep/10 px-2 py-0.5 text-[0.55rem] font-bold uppercase tracking-wider text-gold-deep">
                          {an.type || "Announcement"}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-lg font-bold text-ink">{an.title}</h3>
                      <p className="mt-1 text-xs font-semibold text-stone">Time/Schedule: {an.time}</p>
                      <p className="mt-1.5 text-xs text-stone/80">{an.detail}</p>
                    </div>
                    <div className="mt-4 flex justify-end gap-2 border-t border-ink/10 pt-3">
                      <button onClick={() => openEditAnnouncement(an)} className="btn btn-ghost-dark !px-3 !py-1 !text-[0.65rem]">
                        Edit
                      </button>
                      <button onClick={() => removeAnnouncement(an.id)} className="btn btn-ghost-dark !px-3 !py-1 !text-[0.65rem] text-oxblood hover:border-oxblood">
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}

          {loading && <p className="mt-6 text-center text-sm text-stone">Updating data…</p>}
        </div>
      </div>

      {/* Sermon Modal */}
      {showSermonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ebony/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg border border-ink/20 bg-parchment p-6 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-ink">
              {editingSermon ? "Edit Sermon" : "Add New Sermon"}
            </h3>
            <form onSubmit={saveSermon} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Day (Number)</label>
                  <input
                    type="text"
                    required
                    value={sermonForm.day}
                    onChange={(e) => setSermonForm({ ...sermonForm, day: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="22"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Month (e.g. JUL)</label>
                  <input
                    type="text"
                    required
                    value={sermonForm.month}
                    onChange={(e) => setSermonForm({ ...sermonForm, month: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="JUL"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Sermon Title</label>
                <input
                  type="text"
                  required
                  value={sermonForm.title}
                  onChange={(e) => setSermonForm({ ...sermonForm, title: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="The Faith That Stands"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Scripture Reference</label>
                <input
                  type="text"
                  required
                  value={sermonForm.scripture}
                  onChange={(e) => setSermonForm({ ...sermonForm, scripture: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="Genesis 32:24–30"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Preacher</label>
                <input
                  type="text"
                  required
                  value={sermonForm.preacher}
                  onChange={(e) => setSermonForm({ ...sermonForm, preacher: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="Pastor Emmanuel Okafor"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowSermonModal(false)} className="btn btn-ghost-dark !px-4 !py-2">
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold !px-4 !py-2">
                  Save Sermon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ebony/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg border border-ink/20 bg-parchment p-6 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-ink">
              {editingEvent ? "Edit Event" : "Add Upcoming Event"}
            </h3>
            <form onSubmit={saveEvent} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Day (e.g. 15)</label>
                  <input
                    type="text"
                    required
                    value={eventForm.day}
                    onChange={(e) => setEventForm({ ...eventForm, day: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Month (e.g. JUL)</label>
                  <input
                    type="text"
                    required
                    value={eventForm.month}
                    onChange={(e) => setEventForm({ ...eventForm, month: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="JUL"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Event Title</label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="Community Prayer & Praise Night"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Time Schedule</label>
                  <input
                    type="text"
                    required
                    value={eventForm.time}
                    onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="18:00 – 21:00"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Tag / Type</label>
                  <input
                    type="text"
                    value={eventForm.type}
                    onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="Upcoming Event"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Location / Details</label>
                <textarea
                  rows={3}
                  required
                  value={eventForm.detail}
                  onChange={(e) => setEventForm({ ...eventForm, detail: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="Main Sanctuary · All welcome."
                />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowEventModal(false)} className="btn btn-ghost-dark !px-4 !py-2">
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold !px-4 !py-2">
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Announcement Modal */}
      {showAnnouncementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ebony/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg border border-ink/20 bg-parchment p-6 shadow-xl">
            <h3 className="font-display text-2xl font-bold text-ink">
              {editingAnnouncement ? "Edit Announcement" : "Add Announcement"}
            </h3>
            <form onSubmit={saveAnnouncement} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Day (e.g. 28)</label>
                  <input
                    type="text"
                    required
                    value={announcementForm.day}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, day: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="28"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Month (e.g. JUL)</label>
                  <input
                    type="text"
                    required
                    value={announcementForm.month}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, month: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="JUL"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Announcement Title</label>
                <input
                  type="text"
                  required
                  value={announcementForm.title}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="Sunday School Volunteer Registration"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Schedule / Time</label>
                  <input
                    type="text"
                    required
                    value={announcementForm.time}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, time: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="After service"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-stone">Tag / Type</label>
                  <input
                    type="text"
                    value={announcementForm.type}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, type: e.target.value })}
                    className="mt-1 w-full border border-ink/20 p-2 text-sm"
                    placeholder="Announcement"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-stone">Details</label>
                <textarea
                  rows={3}
                  required
                  value={announcementForm.detail}
                  onChange={(e) => setAnnouncementForm({ ...announcementForm, detail: e.target.value })}
                  className="mt-1 w-full border border-ink/20 p-2 text-sm"
                  placeholder="Register at the welcome desk or contact Sister Ruth."
                />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" onClick={() => setShowAnnouncementModal(false)} className="btn btn-ghost-dark !px-4 !py-2">
                  Cancel
                </button>
                <button type="submit" className="btn btn-gold !px-4 !py-2">
                  Save Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

function StatCard({ icon, label, value, accent }: { icon: string; label: string; value: number; accent?: boolean }) {
  return (
    <div className={cn("border bg-parchment p-6", accent ? "border-gold-deep/50" : "border-ink/15")}>
      <Icon name={icon} className={cn("h-6 w-6", accent ? "text-gold-deep" : "text-stone")} />
      <p className="mt-4 font-display text-4xl font-bold tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-stone">{label}</p>
    </div>
  );
}
