const AuditLog = require("../models/AuditLogs");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const { isObjectId, getPagination, paginationMeta } = require("../utils/query");

exports.listAuditLogs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { user, action, entity, from, to } = req.query;
  const filter = {};

  if (user) {
    if (!isObjectId(user)) throw new AppError("Invalid user id", 400);
    filter.user = user;
  }
  if (action) filter.action = String(action).toUpperCase();
  if (entity) filter.entity = String(entity);

  if (from || to) {
    filter.createdAt = {};
    if (from) {
      const start = new Date(from);
      if (Number.isNaN(start.getTime())) throw new AppError("Invalid from date", 400);
      filter.createdAt.$gte = start;
    }
    if (to) {
      const end = new Date(to);
      if (Number.isNaN(end.getTime())) throw new AppError("Invalid to date", 400);
      end.setUTCDate(end.getUTCDate() + 1); 
      filter.createdAt.$lt = end;
    }
  }

  const [data, total] = await Promise.all([
    AuditLog.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(filter),
  ]);

  res.json({ success: true, data, pagination: paginationMeta(total, page, limit) });
});