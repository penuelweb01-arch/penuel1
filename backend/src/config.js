// Central configuration.
// ----------------------------------------------------------------------
// Every value comes from the environment. Nothing sensitive is ever
// written in source. In production the process refuses to boot if a
// required secret is missing — failing loudly at startup is far safer
// than silently running with a default secret.

import "dotenv/config";

const isProd = process.env.NODE_ENV === "production";

function required(name) {
  const v = process.env[name];
  if (!v || !v.trim()) {
    throw new Error(`[FATAL] Missing required environment variable: ${name}`);
  }
  return v.trim();
}

function optional(name, fallback) {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : fallback;
}

// JWT secret must be long enough to resist offline brute force.
function jwtSecret() {
  if (!isProd) return "dev-only-insecure-secret-not-used-in-production";
  const s = required("JWT_SECRET");
  if (s.length < 32) {
    throw new Error("[FATAL] JWT_SECRET must be at least 32 characters.");
  }
  return s;
}

// A comma-separated allow-list, so the apex domain and www both work.
function allowedOrigins() {
  const raw = optional(
    "ALLOWED_ORIGINS",
    isProd ? "" : "http://localhost:5173,http://127.0.0.1:5173"
  );
  const list = raw
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);

  // Render supplies the service's public hostname automatically. Allowing
  // it here keeps the first deployment usable before a custom domain is
  // attached, while ALLOWED_ORIGINS remains the explicit allow-list for
  // additional domains.
  if (process.env.RENDER_EXTERNAL_HOSTNAME) {
    list.push(`https://${process.env.RENDER_EXTERNAL_HOSTNAME}`);
  }

  const unique = [...new Set(list)];
  if (isProd && unique.length === 0) {
    throw new Error("[FATAL] ALLOWED_ORIGINS must be set in production.");
  }
  return unique;
}

const config = {
  env: process.env.NODE_ENV || "development",
  isProd,

  // Render injects PORT. Binding 0.0.0.0 is required for Render health checks.
  port: parseInt(optional("PORT", "4000"), 10),
  host: optional("HOST", isProd ? "0.0.0.0" : "127.0.0.1"),

  allowedOrigins: allowedOrigins(),

  jwt: {
    secret: jwtSecret(),
    // Short access token: a stolen token is useless within minutes.
    accessTtl: optional("JWT_ACCESS_TTL", "15m"),
    refreshDays: parseInt(optional("JWT_REFRESH_DAYS", "7"), 10),
    issuer: "penuelpentecostalchurch.org",
    audience: "penuel-admin",
  },

  limits: {
    auth: parseInt(optional("RATE_LIMIT_AUTH", "5"), 10),
    write: parseInt(optional("RATE_LIMIT_WRITE", "5"), 10),
    general: parseInt(optional("RATE_LIMIT_GENERAL", "120"), 10),
  },

  // Account lockout after repeated bad passwords.
  lockout: {
    maxAttempts: parseInt(optional("LOCKOUT_MAX_ATTEMPTS", "8"), 10),
    minutes: parseInt(optional("LOCKOUT_MINUTES", "15"), 10),
  },

  bcryptRounds: parseInt(optional("BCRYPT_ROUNDS", "12"), 10),

  // Seed values are read once by `npm run db:seed` and never at runtime.
  seed: {
    email: optional("SEED_ADMIN_EMAIL", ""),
    password: optional("SEED_ADMIN_PASSWORD", ""),
    name: optional("SEED_ADMIN_NAME", "Church Administrator"),
  },
};

export default config;
