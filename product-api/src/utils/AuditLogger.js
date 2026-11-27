const AuditLog = require("../models/AuditLogs");

const SECRET_KEYS = ["password", "newPassword", "oldPassword", "token"];


function clean(value) {
  if (value === undefined) return undefined;
  return JSON.parse(
    JSON.stringify(value, (key, val) => (SECRET_KEYS.includes(key) ? undefined : val))
  );
}


function diff(before, after, fields) {
  const changes = {};
  for (const field of fields) {
    const from = before[field] ?? null;
    const to = after[field] ?? null;
    if (JSON.stringify(from) !== JSON.stringify(to)) {
      changes[field] = { from, to };
    }
  }
  return changes;
}

async function logAudit({ user, action, entity, entityId, changes, req }) {
  try {
    await AuditLog.create({
      user: user?._id || user || undefined,
      action,
      entity,
      entityId,
      changes: clean(changes),
      ipAddress: req?.ip,
    });
  } catch (err) {
    console.error("Audit log failed:", err.message);
  }
}

module.exports = { logAudit, diff };