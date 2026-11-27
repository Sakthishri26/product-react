const router = require("express").Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const { PERMISSIONS: P } = require("../config/permissions");
const c = require("../controllers/auditLog.controller");

router.get("/", auth, authorize(P.AUDIT_VIEW), c.listAuditLogs);

module.exports = router;