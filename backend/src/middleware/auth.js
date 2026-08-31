// Authentication & authorization.
// ----------------------------------------------------------------------
// Design notes:
//  * Access tokens are short-lived JWTs (15 min) and are never stored.
//  * Refresh tokens are long random strings. Only a SHA-256 hash is
//    persisted, so a database leak yields no usable sessions.
//  * Refresh tokens rotate on every use. Re-use of a consumed token
//    revokes the whole family (theft detection).

import jwt from "jsonwebtoken";
import { randomBytes, createHash, timingSafeEqual } from "node:crypto";
import config from "../config.js";
import prisma from "../lib/prisma.js";

export function clientIp(req) {
  return (
    req.headers["cf-connecting-ip"] ||
    req.headers["x-forwarded-for"] ||
    req.ip ||
    "unknown"
  )
    .toString()
    .split(",")[0]
    .trim();
}

const sha256 = (v) => createHash("sha256").update(v).digest("hex");

/** Require a valid, unexpired access token. */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required." });
  }
  const token = header.slice(7).trim();
  try {
    const payload = jwt.verify(token, config.jwt.secret, {
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
      algorithms: ["HS256"], // pin the algorithm: blocks `alg: none` attacks
    });
    req.admin = { id: payload.sub, email: payload.email, role: payload.role };
    return next();
  } catch {
    // Never leak why verification failed.
    return res.status(401).json({ error: "Session expired or invalid." });
  }
}

/**
 * Require one of the given roles.
 * The role is read from the signed token, never from the request body,
 * which is what prevents privilege escalation.
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.admin) {
      return res.status(401).json({ error: "Authentication required." });
    }
    if (!roles.includes(req.admin.role)) {
      return res.status(403).json({ error: "You do not have permission." });
    }
    return next();
  };
}

/** Issue an access token plus a rotating refresh token. */
export async function issueTokens(admin) {
  const accessToken = jwt.sign(
    { email: admin.email, role: admin.role },
    config.jwt.secret,
    {
      subject: admin.id,
      expiresIn: config.jwt.accessTtl,
      issuer: config.jwt.issuer,
      audience: config.jwt.audience,
      algorithm: "HS256",
    }
  );

  const refreshToken = randomBytes(48).toString("base64url");
  const expiresAt = new Date(
    Date.now() + config.jwt.refreshDays * 86_400_000
  );

  await prisma.refreshToken.create({
    data: { tokenHash: sha256(refreshToken), adminId: admin.id, expiresAt },
  });

  return { accessToken, refreshToken };
}

/** Rotate a refresh token. Detects and punishes re-use. */
export async function rotateRefreshToken(rawToken) {
  if (!rawToken || typeof rawToken !== "string") return null;

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(rawToken) },
    include: { admin: true },
  });

  if (!stored) return null;

  // Re-use of an already-revoked token means it was stolen.
  // Revoke every session belonging to that admin.
  if (stored.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { adminId: stored.adminId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await audit(stored.admin.email, "refresh_reuse_detected", stored.adminId);
    return null;
  }

  if (stored.expiresAt < new Date()) return null;

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  return issueTokens(stored.admin);
}

/** Revoke every active session for an admin (used by logout). */
export async function revokeAllSessions(adminId) {
  await prisma.refreshToken.updateMany({
    where: { adminId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

/** Constant-time string comparison helper. */
export function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

/** Append an entry to the audit trail. Never throws. */
export async function audit(actor, action, target, details, ip) {
  try {
    await prisma.auditLog.create({
      data: { actor, action, target: target ?? null, details: details ?? null, ip: ip ?? null },
    });
  } catch {
    /* auditing must never break a request */
  }
}
