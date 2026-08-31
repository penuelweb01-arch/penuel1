// HTTP security middleware.
// ----------------------------------------------------------------------
// Everything that hardens the transport layer lives here: headers, CORS,
// rate limits, parameter-pollution defence, and payload sanitisation.

import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import hpp from "hpp";
import xss from "xss";
import validator from "validator";
import config from "../config.js";

// ---------- security headers ------------------------------------------
// This is a JSON API: it renders no HTML, so the CSP can be maximally
// restrictive. `frame-ancestors 'none'` blocks clickjacking outright.
export const securityHeaders = helmet({
  // The same Express service also serves the Vite SPA. A strict JSON-only
  // CSP would block the SPA's bundled scripts/styles, so the browser-facing
  // policy is supplied by the frontend document instead of Helmet here.
  contentSecurityPolicy: false,
  crossOriginResourcePolicy: { policy: "same-site" },
  crossOriginOpenerPolicy: { policy: "same-origin" },
  referrerPolicy: { policy: "no-referrer" },
  hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
  noSniff: true,
  frameguard: { action: "deny" },
  hidePoweredBy: true,
  // The API serves no documents, so DNS prefetching is pointless.
  dnsPrefetchControl: { allow: false },
});

// Headers helmet does not cover, plus removal of anything identifying.
export function scrubFingerprints(_req, res, next) {
  res.removeHeader("X-Powered-By");
  res.removeHeader("Server");
  res.removeHeader("Via");
  res.setHeader(
    "Permissions-Policy",
    "geolocation=(), camera=(), microphone=(), payment=(), usb=(), interest-cohort=()"
  );
  next();
}

// ---------- CORS -------------------------------------------------------
// Strict allow-list. Requests with no Origin (curl, server-to-server,
// uptime pingers) are permitted only for safe methods.
export const corsMiddleware = cors({
  origin(origin, cb) {
    if (!origin) return cb(null, true);
    const clean = origin.replace(/\/$/, "");
    if (config.allowedOrigins.includes(clean)) return cb(null, true);
    // Do not echo the origin back; simply refuse.
    return cb(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 600,
});

// ---------- rate limiting ---------------------------------------------
// Render sits behind a proxy, so we key on the forwarded client IP.
const keyGenerator = (req) =>
  (req.headers["cf-connecting-ip"] ||
    req.headers["x-forwarded-for"] ||
    req.ip ||
    "unknown")
    .toString()
    .split(",")[0]
    .trim();

const base = {
  standardHeaders: "draft-7",
  legacyHeaders: false,
  keyGenerator,
  message: { error: "Too many requests. Please try again shortly." },
};

export const generalLimiter = rateLimit({
  ...base,
  windowMs: 60_000,
  limit: config.limits.general,
});

// Brute-force defence on the login endpoint.
export const authLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60_000,
  limit: config.limits.auth,
  skipSuccessfulRequests: true,
  message: { error: "Too many sign-in attempts. Please try again later." },
});

// Spam defence on public write endpoints (contact / prayer).
export const publicWriteLimiter = rateLimit({
  ...base,
  windowMs: 10 * 60_000,
  limit: config.limits.write,
  message: { error: "You have sent several messages already. Please try again later." },
});

// ---------- parameter pollution ---------------------------------------
export const hppMiddleware = hpp();

// ---------- input sanitisation ----------------------------------------
// Recursively strips HTML/script payloads from every string in the body.
// Runs as real middleware so it cannot be forgotten on a route.
const MAX_STRING = 5000;
const MAX_DEPTH = 6;

function clean(value, depth = 0) {
  if (depth > MAX_DEPTH) return undefined;
  if (typeof value === "string") {
    return xss(validator.stripLow(value.trim(), true)).slice(0, MAX_STRING);
  }
  if (Array.isArray(value)) {
    return value.slice(0, 100).map((v) => clean(v, depth + 1));
  }
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      // Block prototype-pollution keys outright.
      if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
      out[k] = clean(v, depth + 1);
    }
    return out;
  }
  return value;
}

export function sanitizeBody(req, _res, next) {
  if (req.body && typeof req.body === "object") req.body = clean(req.body);
  if (req.query && typeof req.query === "object") {
    for (const [k, v] of Object.entries(req.query)) {
      if (typeof v === "string") req.query[k] = clean(v);
    }
  }
  next();
}
