// Public routes.
// ----------------------------------------------------------------------
// Unauthenticated, but rate-limited, validated, and read-only apart from
// the two form endpoints. Every response is explicitly field-selected so
// no internal column can ever leak.

import { Router } from "express";
import prisma from "../lib/prisma.js";
import { publicWriteLimiter } from "../middleware/security.js";
import { validateBody } from "../lib/validate.js";

const router = Router();

// Public content changes rarely: permit intermediary/browser caching.
const cacheable = (_req, res, next) => {
  res.set("Cache-Control", "public, max-age=300, s-maxage=600, stale-while-revalidate=86400");
  next();
};

// ---------- content ----------------------------------------------------

router.get("/sermons", cacheable, async (_req, res, next) => {
  try {
    res.json(
      await prisma.sermon.findMany({
        where: { published: true },
        orderBy: { createdAt: "desc" },
        take: 12,
        select: { id: true, day: true, month: true, title: true, scripture: true, preacher: true },
      })
    );
  } catch (err) {
    next(err);
  }
});

router.get("/events-and-announcements", cacheable, async (_req, res, next) => {
  try {
    const select = {
      id: true, day: true, month: true, title: true, time: true, type: true, detail: true,
    };
    const [events, announcements] = await Promise.all([
      prisma.event.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 8, select }),
      prisma.announcement.findMany({ where: { published: true }, orderBy: { createdAt: "desc" }, take: 8, select }),
    ]);
    res.json([...events, ...announcements]);
  } catch (err) {
    next(err);
  }
});

router.get("/testimonies", cacheable, async (_req, res, next) => {
  try {
    res.json(
      await prisma.testimony.findMany({
        orderBy: { createdAt: "desc" },
        take: 4,
        select: { id: true, name: true, role: true, quote: true },
      })
    );
  } catch (err) {
    next(err);
  }
});

router.get("/services", cacheable, async (_req, res, next) => {
  try {
    res.json(
      await prisma.service.findMany({
        orderBy: { sortOrder: "asc" },
        select: { id: true, day: true, time: true, name: true, description: true, featured: true },
      })
    );
  } catch (err) {
    next(err);
  }
});

// ---------- forms ------------------------------------------------------

const SUBJECTS = [
  "Plan a visit", "Prayer request", "Giving & stewardship",
  "Outreach & serving", "Scholarship fund", "Something else", "General",
];

router.post(
  "/contact",
  publicWriteLimiter,
  validateBody({
    name: { type: "string", required: true, min: 2, max: 120 },
    email: { type: "email", required: true },
    subject: { type: "string", oneOf: SUBJECTS, default: "General", max: 80 },
    message: { type: "string", required: true, min: 10, max: 4000 },
    // Honeypot: real browsers leave this empty.
    company: { type: "string", max: 200, default: "" },
  }),
  async (req, res, next) => {
    try {
      // Bots fill hidden fields. Return a plausible success and store nothing.
      if (req.body.company) {
        return res.status(202).json({ reference: "PNC-RECEIVED" });
      }
      const { name, email, subject, message } = req.body;
      const rec = await prisma.contactMessage.create({
        data: { name, email, subject, message },
        select: { id: true },
      });
      return res.status(202).json({ reference: rec.id.slice(0, 8).toUpperCase() });
    } catch (err) {
      return next(err);
    }
  }
);

router.post(
  "/prayer",
  publicWriteLimiter,
  validateBody({
    name: { type: "string", required: true, min: 2, max: 120 },
    email: { type: "string", max: 200, default: "" },
    message: { type: "string", required: true, min: 5, max: 4000 },
    company: { type: "string", max: 200, default: "" },
  }),
  async (req, res, next) => {
    try {
      if (req.body.company) {
        return res.status(202).json({ reference: "PNC-RECEIVED" });
      }
      const { name, email, message } = req.body;
      const rec = await prisma.prayerRequest.create({
        data: { name, email, message },
        select: { id: true },
      });
      return res.status(202).json({ reference: rec.id.slice(0, 8).toUpperCase() });
    } catch (err) {
      return next(err);
    }
  }
);

export default router;
