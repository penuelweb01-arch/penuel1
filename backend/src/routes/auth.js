// Authentication routes.
// ----------------------------------------------------------------------
// POST /login    — exchange credentials for tokens
// POST /refresh  — rotate a refresh token
// POST /logout   — revoke every session for the caller

import { Router } from "express";
import bcrypt from "bcryptjs";
import prisma from "../lib/prisma.js";
import config from "../config.js";
import { authLimiter } from "../middleware/security.js";
import { validateBody } from "../lib/validate.js";
import {
  issueTokens,
  rotateRefreshToken,
  revokeAllSessions,
  requireAuth,
  audit,
  clientIp,
} from "../middleware/auth.js";

const router = Router();

// A fixed dummy hash. Comparing against it when the account does not exist
// keeps the response time identical, preventing user enumeration by timing.
const DUMMY_HASH = "$2a$12$C6UzMDM.H6dfI/f/IKcEe.7Vd0m7Z5nJv7Q3H8mZ2Y1kL9pQ0rS3u";

const GENERIC_LOGIN_ERROR = "Invalid email or password.";

router.post(
  "/login",
  authLimiter,
  validateBody({
    email: { type: "email", required: true },
    password: { type: "string", required: true, min: 8, max: 200 },
  }),
  async (req, res, next) => {
    try {
      const email = req.body.email.toLowerCase();
      const ip = clientIp(req);

      const admin = await prisma.admin.findUnique({ where: { email } });

      // Account lockout check.
      if (admin?.lockedUntil && admin.lockedUntil > new Date()) {
        await audit(email, "login_blocked_locked", admin.id, null, ip);
        return res
          .status(423)
          .json({ error: "This account is temporarily locked. Please try again later." });
      }

      const ok = await bcrypt.compare(
        req.body.password,
        admin?.passwordHash || DUMMY_HASH
      );

      if (!admin || !ok) {
        if (admin) {
          const attempts = admin.failedAttempts + 1;
          const lock =
            attempts >= config.lockout.maxAttempts
              ? new Date(Date.now() + config.lockout.minutes * 60_000)
              : null;
          await prisma.admin.update({
            where: { id: admin.id },
            data: { failedAttempts: lock ? 0 : attempts, lockedUntil: lock },
          });
          await audit(email, "login_failed", admin.id, `attempt ${attempts}`, ip);
        } else {
          await audit(email, "login_failed_unknown_user", null, null, ip);
        }
        return res.status(401).json({ error: GENERIC_LOGIN_ERROR });
      }

      const tokens = await issueTokens(admin);

      await prisma.admin.update({
        where: { id: admin.id },
        data: { lastLoginAt: new Date(), failedAttempts: 0, lockedUntil: null },
      });
      await audit(admin.email, "login_success", admin.id, null, ip);

      return res.json({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        admin: { email: admin.email, name: admin.name, role: admin.role },
      });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  "/refresh",
  authLimiter,
  validateBody({ refreshToken: { type: "string", required: true, min: 20, max: 200 } }),
  async (req, res, next) => {
    try {
      const tokens = await rotateRefreshToken(req.body.refreshToken);
      if (!tokens) {
        return res.status(401).json({ error: "Session expired. Please sign in again." });
      }
      return res.json(tokens);
    } catch (err) {
      return next(err);
    }
  }
);

router.post("/logout", requireAuth, async (req, res, next) => {
  try {
    await revokeAllSessions(req.admin.id);
    await audit(req.admin.email, "logout", req.admin.id, null, clientIp(req));
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

export default router;
