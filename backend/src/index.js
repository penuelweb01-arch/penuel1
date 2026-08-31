// Penuel Pentecostal Church — API server.
// ----------------------------------------------------------------------
// Boots an Express app that exposes only what the website needs. Nothing
// in a response identifies the runtime, framework, ORM, or database.

import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import compression from "compression";
import config from "./config.js";
import prisma from "./lib/prisma.js";
import {
  securityHeaders,
  scrubFingerprints,
  corsMiddleware,
  generalLimiter,
  hppMiddleware,
  sanitizeBody,
} from "./middleware/security.js";

import authRoutes from "./routes/auth.js";
import adminRoutes from "./routes/admin.js";
import publicRoutes from "./routes/public.js";

const app = express();

// Render terminates TLS at its proxy; trust exactly one hop so that
// req.ip and rate limiting see the true client address.
app.set("trust proxy", 1);
app.disable("x-powered-by");
app.disable("etag"); // ETags on JSON can leak state between users

// ---------- middleware (order matters) --------------------------------
app.use(scrubFingerprints);
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(compression());
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false, limit: "32kb" }));
app.use(hppMiddleware);
app.use(sanitizeBody);
app.use(generalLimiter);

// ---------- health check ----------------------------------------------
// Render pings this. It deliberately reveals nothing beyond liveness.
app.get("/healthz", (_req, res) => res.status(200).json({ status: "ok" }));

// ---------- routes ------------------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);

// ---------- frontend ----------------------------------------------------
// Render deploys the whole stack as one web service. The Vite build lives at
// ../frontend/dist relative to this file, so Express serves the public site
// and the API from the same origin.
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDist = path.resolve(__dirname, "../../frontend/dist");

app.use(express.static(frontendDist, {
  index: "index.html",
  maxAge: config.isProd ? "1d" : 0,
  etag: true,
}));

// The frontend uses hash routing today, but serving index.html for ordinary
// browser paths also makes the deployment resilient to future path routing.
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/") || req.path === "/api" || req.path === "/healthz") {
    return next();
  }
  return res.sendFile(path.join(frontendDist, "index.html"), (err) => {
    if (err) next(err);
  });
});

// ---------- 404 ---------------------------------------------------------
app.use((_req, res) => res.status(404).json({ error: "Not found." }));

// ---------- error handler ----------------------------------------------
// The only place errors are rendered. Full detail goes to the server log;
// the client receives a generic sentence with no paths, SQL, or stack.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  const status = Number.isInteger(err.status) ? err.status : 500;

  console.error(
    JSON.stringify({
      at: new Date().toISOString(),
      level: status >= 500 ? "error" : "warn",
      method: req.method,
      path: req.originalUrl,
      name: err.name,
      code: err.code,
      message: err.message,
      stack: config.isProd ? undefined : err.stack,
    })
  );

  const messages = {
    400: "That request could not be understood.",
    401: "Authentication required.",
    403: "You do not have permission.",
    404: "Not found.",
    409: "That item already exists.",
    413: "That upload is too large.",
    423: "This account is temporarily locked.",
    429: "Too many requests. Please try again shortly.",
  };

  res.status(status).json({
    error: messages[status] || "Something went wrong. Please try again later.",
  });
});

// ---------- lifecycle ----------------------------------------------------
const server = app.listen(config.port, config.host, () => {
  console.log(`[api] listening on ${config.host}:${config.port} (${config.env})`);
});

async function shutdown(signal) {
  console.log(`[api] ${signal} received, shutting down`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
  // Force-exit if connections refuse to drain.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (reason) => {
  console.error(JSON.stringify({ level: "fatal", type: "unhandledRejection", reason: String(reason) }));
});

export default app;
