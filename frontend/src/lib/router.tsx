import { useEffect, useState, type AnchorHTMLAttributes, type ReactNode } from "react";

/**
 * Application routes.
 *
 * Administrative paths deliberately avoid the predictable /admin,
 * /dashboard and /login names that automated scanners probe for.
 * This is defence-in-depth only — every one of them is still guarded by
 * real authentication and authorization on the server.
 */
export const ROUTES = {
  home: "/",
  who: "/who-we-are",
  work: "/our-work",
  about: "/about",
  contact: "/contact",

  // Non-obvious administrative area.
  login: "/office/gate",
  admin: "/office/desk",
  database: "/office/records",
} as const;

/** Paths that must never render the public header/footer or be indexed. */
export const PRIVATE_PATHS: string[] = [ROUTES.login, ROUTES.admin, ROUTES.database];

export function isPrivatePath(path: string): boolean {
  return PRIVATE_PATHS.includes(path) || path.startsWith("/office");
}

export function normalizePath(raw: string): string {
  let p = raw.replace(/^#/, "");
  // Strip any query/hash fragment an attacker might append.
  p = p.split("?")[0].split("#")[0];
  if (!p.startsWith("/")) p = "/" + p;
  if (p.length > 1 && p.endsWith("/")) p = p.slice(0, -1);
  return p === "" ? "/" : p;
}

export function usePath(): string {
  const [path, setPath] = useState(() => normalizePath(window.location.hash));
  useEffect(() => {
    const onChange = () => setPath(normalizePath(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return path;
}

export function navigate(to: string) {
  window.location.hash = to;
}

interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  to: string;
  children: ReactNode;
}

export function Link({ to, children, ...rest }: LinkProps) {
  return (
    <a href={`#${to}`} {...rest}>
      {children}
    </a>
  );
}
