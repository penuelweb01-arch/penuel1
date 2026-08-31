// Administrative routes.
// ----------------------------------------------------------------------
// `requireAuth` is applied to the whole router, so no endpoint below can
// ever be reached anonymously. Destructive actions additionally require a
// role. Every mutation is written to the audit trail.

import { Router } from "express";
import prisma from "../lib/prisma.js";
import { requireAuth, requireRole, audit, clientIp } from "../middleware/auth.js";
import { validateBody, validateUuidParam } from "../lib/validate.js";

const router = Router();

// Blanket protection — must be the first middleware on this router.
router.use(requireAuth);

// Admin data is never cached anywhere.
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  next();
});

const MONTHS = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];

const sermonSchema = {
  day: { type: "int", required: true, min: 1, max: 31 },
  month: { type: "string", required: true, oneOf: MONTHS },
  title: { type: "string", required: true, min: 2, max: 200 },
  scripture: { type: "string", required: true, min: 2, max: 200 },
  preacher: { type: "string", required: true, min: 2, max: 150 },
  published: { type: "bool", default: true },
};

const itemSchema = {
  day: { type: "string", required: true, max: 4 },
  month: { type: "string", required: true, oneOf: MONTHS },
  title: { type: "string", required: true, min: 2, max: 200 },
  time: { type: "string", required: true, max: 80 },
  type: { type: "string", max: 60, default: "Upcoming Event" },
  detail: { type: "string", required: true, min: 2, max: 1000 },
  published: { type: "bool", default: true },
};

const id = validateUuidParam("id");

// ---------- dashboard --------------------------------------------------

router.get("/dashboard", async (_req, res, next) => {
  try {
    const [contacts, unreadContacts, prayers, sermons, events, announcements, testimonies] =
      await Promise.all([
        prisma.contactMessage.count(),
        prisma.contactMessage.count({ where: { read: false } }),
        prisma.prayerRequest.count(),
        prisma.sermon.count(),
        prisma.event.count(),
        prisma.announcement.count(),
        prisma.testimony.count(),
      ]);
    res.json({ contacts, unreadContacts, prayers, sermons, events, announcements, testimonies });
  } catch (err) {
    next(err);
  }
});

// ---------- contact messages ------------------------------------------

router.get("/messages", async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page ?? "1", 10) || 1);
    const take = Math.min(50, Math.max(1, parseInt(req.query.take ?? "25", 10) || 25));
    const [data, total] = await Promise.all([
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * take,
        take,
      }),
      prisma.contactMessage.count(),
    ]);
    res.json({ data, total, page, take });
  } catch (err) {
    next(err);
  }
});

router.patch("/messages/:id/read", id, async (req, res, next) => {
  try {
    const rec = await prisma.contactMessage.update({
      where: { id: req.params.id },
      data: { read: true },
    });
    await audit(req.admin.email, "message_read", rec.id, null, clientIp(req));
    res.json(rec);
  } catch (err) {
    next(err);
  }
});

router.delete("/messages/:id", id, requireRole("super_admin", "editor"), async (req, res, next) => {
  try {
    await prisma.contactMessage.delete({ where: { id: req.params.id } });
    await audit(req.admin.email, "message_deleted", req.params.id, null, clientIp(req));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// ---------- prayer requests -------------------------------------------
// Sensitive: only a super_admin may read them.

router.get("/prayers", requireRole("super_admin"), async (_req, res, next) => {
  try {
    res.json(await prisma.prayerRequest.findMany({ orderBy: { createdAt: "desc" }, take: 100 }));
  } catch (err) {
    next(err);
  }
});

// ---------- generic CRUD factory --------------------------------------
// One implementation for the three content types keeps the authorization
// and audit behaviour identical across all of them.

function crud(path, model, schema, label) {
  router.get(`/${path}`, async (_req, res, next) => {
    try {
      res.json(await prisma[model].findMany({ orderBy: { createdAt: "desc" } }));
    } catch (err) {
      next(err);
    }
  });

  router.post(`/${path}`, validateBody(schema), async (req, res, next) => {
    try {
      const rec = await prisma[model].create({ data: req.body });
      await audit(req.admin.email, `${label}_created`, rec.id, rec.title, clientIp(req));
      res.status(201).json(rec);
    } catch (err) {
      next(err);
    }
  });

  router.patch(`/${path}/:id`, id, validateBody(schema), async (req, res, next) => {
    try {
      const rec = await prisma[model].update({ where: { id: req.params.id }, data: req.body });
      await audit(req.admin.email, `${label}_updated`, rec.id, rec.title, clientIp(req));
      res.json(rec);
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/${path}/:id`, id, requireRole("super_admin", "editor"), async (req, res, next) => {
    try {
      await prisma[model].delete({ where: { id: req.params.id } });
      await audit(req.admin.email, `${label}_deleted`, req.params.id, null, clientIp(req));
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  });
}

crud("sermons", "sermon", sermonSchema, "sermon");
crud("events", "event", itemSchema, "event");
crud("announcements", "announcement", itemSchema, "announcement");

// ---------- audit trail (super_admin only) ----------------------------

router.get("/audit", requireRole("super_admin"), async (req, res, next) => {
  try {
    const take = Math.min(200, Math.max(1, parseInt(req.query.take ?? "100", 10) || 100));
    res.json(await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take }));
  } catch (err) {
    next(err);
  }
});

export default router;
