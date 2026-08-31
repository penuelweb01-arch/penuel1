import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { Icon } from "../components/Icons";
import { Link, ROUTES } from "../lib/router";
import { api } from "../services/api";
import * as db from "../services/localDb";

type TableKey =
  | "sermons"
  | "testimonies"
  | "services"
  | "messages"
  | "prayers"
  | "news"
  | "audit"
  | "session";

interface TableDef {
  key: TableKey;
  title: string;
  description: string;
  icon: string;
  sensitive?: boolean;
  readOnly?: boolean;
}

const TABLES: TableDef[] = [
  {
    key: "sermons",
    title: "sermons",
    description: "Archived sermons with preacher, scripture, and date.",
    icon: "note",
  },
  {
    key: "testimonies",
    title: "testimonies",
    description: "Member testimonies shown on the home page.",
    icon: "heart",
  },
  {
    key: "services",
    title: "services",
    description: "Weekly service schedule.",
    icon: "clock",
  },
  {
    key: "messages",
    title: "contact_messages",
    description: "Messages sent through the contact form.",
    icon: "mail",
  },
  {
    key: "prayers",
    title: "prayer_requests",
    description: "Private prayer requests. Never shown publicly.",
    icon: "hands",
    sensitive: true,
    readOnly: true,
  },
  {
    key: "news",
    title: "news_items",
    description: "Church news and announcements.",
    icon: "book",
  },
  {
    key: "audit",
    title: "audit_logs",
    description: "Every admin action, timestamped.",
    icon: "shield",
    readOnly: true,
  },
  {
    key: "session",
    title: "admin_session",
    description: "Currently logged-in admin. Tokens are redacted.",
    icon: "pin",
    sensitive: true,
    readOnly: true,
  },
];

export default function Database() {
  const [counts, setCounts] = useState<Record<TableKey, number>>(() =>
    Object.fromEntries(TABLES.map((t) => [t.key, 0])) as Record<TableKey, number>
  );
  const [active, setActive] = useState<TableKey | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);
  const [source, setSource] = useState<"backend" | "local" | "unknown">("unknown");

  // Refresh row counts + auto-seed demo data if empty
  useEffect(() => {
    (async () => {
      await db.seedDemoIfEmpty();
      refreshCounts();
    })();
  }, []);

  // When a table is opened, load rows
  useEffect(() => {
    if (active) {
      loadTable(active);
    }
  }, [active]);

  async function refreshCounts() {
    // Always read from local DB (the authoritative mirror).
    const all = await Promise.all(
      TABLES.map(async (t) => {
        if (t.key === "session") {
          const s = await db.loadSession();
          return s ? 1 : 0;
        }
        const list = await db.listAll(t.key);
        return list.length;
      })
    );
    const map = Object.fromEntries(TABLES.map((t, i) => [t.key, all[i]])) as Record<TableKey, number>;
    setCounts(map);
  }

  async function loadTable(key: TableKey) {
    setSelected(null);
    setRows([]);
    setSource("local");

    // Try backend first for tables it exposes.
    try {
      if (key === "sermons") {
        const data = await api.sermons();
        setRows(data);
        setSource("backend");
        return;
      }
      if (key === "messages") {
        const data = await api.messages();
        setRows(data);
        setSource("backend");
        return;
      }
    } catch {
      // Backend unreachable; fall through to local.
    }

    if (key === "session") {
      const s = await db.loadSession();
      setRows(s ? [redactSession(s)] : []);
      setSource("local");
      return;
    }
    const list = await db.listAll(key);
    setRows(list);
    setSource("local");
  }

  function redactSession(s: any) {
    const token = s.accessToken || "";
    return {
      id: "session",
      email: s.admin?.email ?? "—",
      name: s.admin?.name ?? "—",
      role: s.admin?.role ?? "—",
      access_token_prefix: token ? token.slice(0, 16) + "…" : "—",
      _redacted: true,
    };
  }

  async function deleteRow(key: TableKey, id: string) {
    if (!confirm("Delete this record?")) return;
    try {
      if (key === "sermons") await api.deleteSermon(id);
      else if (key === "messages") await api.deleteMessage(id);
      else await db.remove(key, id);
    } catch {
      await db.remove(key, id);
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
    setCounts((prev) => ({ ...prev, [key]: Math.max(0, prev[key] - 1) }));
    setSelected(null);
  }

  const activeDef = active ? TABLES.find((t) => t.key === active) : null;

  return (
    <section className="min-h-[90svh] bg-parchment-2">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-ink/15 pb-6">
          <div>
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.3em] text-gold-deep">Database Preview</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-ink sm:text-4xl">
              {activeDef ? (
                <>
                  <button onClick={() => setActive(null)} className="text-gold-deep hover:text-ink">
                    Tables
                  </button>
                  <span className="mx-2 text-stone/40">/</span>
                  <span>{activeDef.title}</span>
                </>
              ) : (
                <>Tables ({TABLES.length})</>
              )}
            </h1>
            {activeDef && (
              <p className="mt-1 text-sm text-stone">{activeDef.description}</p>
            )}
          </div>
          <div className="flex gap-3">
            <Link to={ROUTES.admin} className="btn btn-ghost-dark !text-[0.68rem]">
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* tables grid */}
        {!active && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TABLES.map((t) => (
              <button
                key={t.key}
                onClick={() => setActive(t.key)}
                className="group flex flex-col items-start gap-3 border border-ink/15 bg-parchment p-5 text-left transition-all hover:-translate-y-1 hover:border-gold-deep/50"
              >
                <div className="flex w-full items-center justify-between">
                  <Icon name={t.icon} className="h-6 w-6 text-gold-deep" />
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.2em]",
                      t.sensitive ? "bg-oxblood/10 text-oxblood" : "bg-gold/15 text-gold-deep"
                    )}
                  >
                    {t.sensitive ? "private" : "public"}
                  </span>
                </div>
                <div className="w-full">
                  <p className="font-mono text-sm font-bold text-ink">{t.title}</p>
                  <p className="mt-1.5 text-[0.78rem] leading-snug text-stone">{t.description}</p>
                </div>
                <div className="flex w-full items-center justify-between border-t border-ink/10 pt-3">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-stone">
                    Rows
                  </span>
                  <span className="font-display text-2xl font-bold tabular-nums text-ink">
                    {counts[t.key] ?? 0}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* rows table */}
        {active && !selected && (
          <div className="mt-6">
            <div className="flex items-center justify-between border-b border-ink/10 pb-3">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-stone">
                {rows.length} {rows.length === 1 ? "record" : "records"}
              </p>
              {source !== "unknown" && (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-[0.2em]",
                    source === "backend"
                      ? "bg-gold/15 text-gold-deep"
                      : "bg-ink/10 text-stone"
                  )}
                >
                  Source: {source === "backend" ? "Live backend" : "Local (offline)"}
                </span>
              )}
            </div>

            {rows.length === 0 ? (
              <p className="mt-10 border border-ink/15 bg-parchment p-10 text-center text-stone">
                No records in this table yet.
              </p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-ink/15 bg-parchment-2/60">
                      {getColumns(active).map((col) => (
                        <th
                          key={col.key}
                          className="px-4 py-3 text-left text-[0.68rem] font-bold uppercase tracking-[0.22em] text-stone"
                        >
                          {col.label}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-right text-[0.68rem] font-bold uppercase tracking-[0.22em] text-stone">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-ink/10 bg-parchment hover:bg-parchment-2/70"
                      >
                        {getColumns(active).map((col) => (
                          <td
                            key={col.key}
                            className="max-w-xs truncate px-4 py-3 text-ink"
                            title={String(row[col.key] ?? "")}
                          >
                            {formatCell(row[col.key])}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => setSelected(row)}
                            className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-gold-deep hover:text-ink"
                          >
                            View
                          </button>
                          {!activeDef?.readOnly && (
                            <>
                              <span className="mx-2 text-ink/20">·</span>
                              <button
                                onClick={() => deleteRow(active, row.id)}
                                className="text-[0.7rem] font-bold uppercase tracking-[0.2em] text-oxblood hover:text-ink"
                              >
                                Delete
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* record detail */}
        {active && selected && (
          <div className="mt-6 border border-ink/15 bg-parchment p-6">
            <div className="flex items-start justify-between gap-4 border-b border-ink/10 pb-4">
              <div>
                <p className="text-[0.68rem] font-bold uppercase tracking-[0.24em] text-gold-deep">
                  Record · {active}
                </p>
                <p className="mt-1 font-mono text-xs text-stone">
                  id: {selected.id ?? "—"}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="btn btn-ghost-dark !px-3 !py-1.5 !text-[0.68rem]"
              >
                ← Back to list
              </button>
            </div>
            <dl className="mt-5 space-y-4">
              {Object.entries(selected).map(([key, value]) => (
                <div
                  key={key}
                  className="grid gap-2 border-b border-ink/5 pb-4 sm:grid-cols-[180px_1fr]"
                >
                  <dt className="font-mono text-[0.72rem] font-bold uppercase tracking-[0.2em] text-stone">
                    {key}
                  </dt>
                  <dd className="whitespace-pre-wrap break-words text-sm text-ink">
                    {formatCell(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}

function getColumns(key: TableKey): { key: string; label: string }[] {
  switch (key) {
    case "sermons":
      return [
        { key: "day", label: "Day" },
        { key: "month", label: "Month" },
        { key: "title", label: "Title" },
        { key: "scripture", label: "Scripture" },
        { key: "preacher", label: "Preacher" },
      ];
    case "testimonies":
      return [
        { key: "name", label: "Name" },
        { key: "role", label: "Role" },
        { key: "quote", label: "Quote" },
      ];
    case "services":
      return [
        { key: "day", label: "Day" },
        { key: "time", label: "Time" },
        { key: "name", label: "Name" },
      ];
    case "messages":
      return [
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "subject", label: "Subject" },
        { key: "message", label: "Message" },
      ];
    case "prayers":
      return [
        { key: "name", label: "Name" },
        { key: "message", label: "Request" },
        { key: "createdAt", label: "Date" },
      ];
    case "news":
      return [
        { key: "title", label: "Title" },
        { key: "summary", label: "Summary" },
        { key: "published", label: "Published" },
      ];
    case "audit":
      return [
        { key: "actor", label: "Actor" },
        { key: "action", label: "Action" },
        { key: "target", label: "Target" },
        { key: "createdAt", label: "Date" },
      ];
    case "session":
      return [
        { key: "email", label: "Email" },
        { key: "name", label: "Name" },
        { key: "role", label: "Role" },
        { key: "access_token_prefix", label: "Token (prefix)" },
      ];
  }
}

function formatCell(v: any): string {
  if (v === null || v === undefined) return "—";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "object") return JSON.stringify(v, null, 2);
  const s = String(v);
  return s.length > 140 ? s.slice(0, 140) + "…" : s;
}
