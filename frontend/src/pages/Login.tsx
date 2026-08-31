import { useState, type FormEvent } from "react";
import { Icon, LogoMark } from "../components/Icons";
import { navigate, ROUTES } from "../lib/router";
import { api, demoMode } from "../services/api";

/**
 * Administrator sign-in.
 *
 * There are NO credentials in this file. Accounts exist only in the
 * database and are created by the server-side seed script. When no backend
 * is configured the page offers a clearly-labelled local preview instead,
 * which touches only this browser's own storage.
 */
export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const preview = demoMode();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.login(email, password);
      navigate(ROUTES.admin);
    } catch (err) {
      // The server already returns a deliberately vague message.
      setError(err instanceof Error && err.message !== "OFFLINE"
        ? err.message
        : "Unable to sign in right now. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function enterPreview() {
    api.startDemoSession();
    navigate(ROUTES.admin);
  }

  return (
    <section className="flex min-h-svh items-center bg-parchment">
      <div className="mx-auto w-full max-w-md px-5 py-12 sm:px-8">
        <div className="flex justify-center">
          <LogoMark className="h-14 w-14 text-ink" />
        </div>
        <h1 className="mt-6 text-center font-display text-3xl font-bold text-ink">
          Staff Sign In
        </h1>
        <p className="mt-2 text-center text-sm text-stone">
          This area is restricted to church staff.
        </p>

        {preview ? (
          <div className="mt-10 border border-ink/15 bg-parchment-2/60 p-6 text-center">
            <Icon name="shield" className="mx-auto h-6 w-6 text-gold-deep" />
            <p className="mt-3 text-sm leading-relaxed text-stone">
              No management server is connected to this site yet, so sign-in is
              unavailable. You can open a <strong className="text-ink">local preview</strong> of
              the panel — it reads and writes only to this browser.
            </p>
            <button onClick={enterPreview} className="btn btn-gold mt-6 w-full">
              Open Local Preview <Icon name="arrow" className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-10 space-y-5" autoComplete="on">
            <div>
              <label htmlFor="email" className="mb-2 block text-[0.68rem] font-bold uppercase tracking-[0.24em] text-stone">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-ink/20 bg-parchment-2 px-4 py-3 text-ink focus:border-gold-deep focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-2 block text-[0.68rem] font-bold uppercase tracking-[0.24em] text-stone">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-ink/20 bg-parchment-2 px-4 py-3 text-ink focus:border-gold-deep focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-2 border border-oxblood/40 bg-oxblood/5 px-4 py-3 text-sm text-oxblood">
                <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0" />
                {error}
              </p>
            )}

            <button type="submit" disabled={busy} className="btn btn-gold w-full disabled:opacity-60">
              {busy ? "Signing in…" : "Sign In"}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
          </form>
        )}

        <p className="mt-10 border-t border-ink/10 pt-6 text-center text-[0.68rem] leading-relaxed text-stone">
          Sign-in attempts are rate-limited and recorded. Accounts lock
          temporarily after repeated failures.
        </p>
      </div>
    </section>
  );
}
