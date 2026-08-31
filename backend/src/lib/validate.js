// Tiny schema validator.
// ----------------------------------------------------------------------
// Dependency-free, allow-list based. Any field not declared in a schema is
// dropped before it ever reaches Prisma, which prevents mass-assignment
// (e.g. a visitor trying to POST `{"role":"super_admin"}`).

import validator from "validator";

const CHECKS = {
  string: (v, r) => {
    if (typeof v !== "string") return "must be text";
    const s = v.trim();
    if (r.min && s.length < r.min) return `must be at least ${r.min} characters`;
    if (r.max && s.length > r.max) return `must be under ${r.max} characters`;
    if (r.pattern && !r.pattern.test(s)) return "contains invalid characters";
    if (r.oneOf && !r.oneOf.includes(s)) return "is not an accepted value";
    return null;
  },
  email: (v) =>
    typeof v === "string" && validator.isEmail(v, { allow_utf8_local_part: false })
      ? null
      : "must be a valid email address",
  int: (v, r) => {
    const n = Number(v);
    if (!Number.isInteger(n)) return "must be a whole number";
    if (r.min !== undefined && n < r.min) return `must be at least ${r.min}`;
    if (r.max !== undefined && n > r.max) return `must be at most ${r.max}`;
    return null;
  },
  bool: (v) =>
    typeof v === "boolean" || v === "true" || v === "false" ? null : "must be true or false",
};

function coerce(type, v) {
  if (type === "int") return Number(v);
  if (type === "bool") return v === true || v === "true";
  if (typeof v === "string") return v.trim();
  return v;
}

/**
 * Build an Express middleware that validates `req.body` against a schema
 * and replaces it with a clean, whitelisted object.
 *
 *   validateBody({ name: { type: "string", required: true, max: 120 } })
 */
export function validateBody(schema) {
  return (req, res, next) => {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const out = {};
    const errors = [];

    for (const [field, rule] of Object.entries(schema)) {
      const raw = body[field];
      const missing = raw === undefined || raw === null || raw === "";

      if (missing) {
        if (rule.required) errors.push(`${field} is required`);
        else if (rule.default !== undefined) out[field] = rule.default;
        continue;
      }

      const problem = CHECKS[rule.type]?.(raw, rule);
      if (problem) errors.push(`${field} ${problem}`);
      else out[field] = coerce(rule.type, raw);
    }

    if (errors.length) {
      // Field-level messages are safe to return: they describe the caller's
      // own input and reveal nothing about the server.
      return res.status(400).json({ error: "Please check the form.", details: errors });
    }

    req.body = out;
    return next();
  };
}

/** Reject any :id path parameter that is not a UUID. */
export function validateUuidParam(name = "id") {
  return (req, res, next) => {
    if (!validator.isUUID(String(req.params[name] || ""))) {
      return res.status(400).json({ error: "Invalid identifier." });
    }
    return next();
  };
}
