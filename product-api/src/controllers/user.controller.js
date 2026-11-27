const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Role = require("../models/Role");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { logAudit } = require("../utils/auditLogger");
const { isObjectId, escapeRegex, getPagination, paginationMeta } = require("../utils/query");


const populated = (query) => query.select("-password").populate("role", "name");

exports.listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search) {
    const regex = { $regex: escapeRegex(search), $options: "i" };
    filter.$or = [{ name: regex }, { email: regex }];
  }
  if (req.query.role) {
    if (!isObjectId(req.query.role)) throw new AppError("Invalid role id", 400);
    filter.role = req.query.role;
  }

  const [data, total] = await Promise.all([
    populated(User.find(filter)).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, data, pagination: paginationMeta(total, page, limit) });
});

exports.createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const roleDoc = await Role.findById(role);
  if (!roleDoc) throw new AppError("Role not found", 400);
  if (await User.exists({ email })) throw new AppError("Email already exists", 400);

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: roleDoc._id,
  });

  await logAudit({
    user: req.user.id,
    action: "CREATE",
    entity: "User",
    entityId: user._id,
    changes: { name, email, role: roleDoc.name },
    req,
  });
  res.status(201).json({ success: true, data: await populated(User.findById(user._id)) });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id).populate("role");
  if (!target) throw new AppError("User not found", 404);

  const { name, role, isActive } = req.body;
  const currentRoleId = target.role ? String(target.role._id) : "";
  const roleChanged = role !== undefined && String(role) !== currentRoleId;
  const statusChanged = isActive !== undefined && isActive !== target.isActive;

  if (String(target._id) === req.user.id && (roleChanged || statusChanged)) {
    throw new AppError("You cannot change your own role or status", 403);
  }

  const changes = {};
  if (name !== undefined && name !== target.name) {
    changes.name = { from: target.name, to: name };
    target.name = name;
  }
  if (roleChanged) {
    const roleDoc = await Role.findById(role);
    if (!roleDoc) throw new AppError("Role not found", 400);
    changes.role = { from: target.role ? target.role.name : null, to: roleDoc.name };
    target.role = roleDoc._id;
  }
  if (statusChanged) {
    target.isActive = isActive;
  }

  await target.save();

  const base = { user: req.user.id, entity: "User", entityId: target._id, req };
  if (Object.keys(changes).length > 0) {
    await logAudit({ ...base, action: "UPDATE", changes });
  }
  if (statusChanged) {
    await logAudit({ ...base, action: isActive ? "ENABLE" : "DISABLE" });
  }

  res.json({ success: true, data: await populated(User.findById(target._id)) });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const target = await User.findById(req.params.id);
  if (!target) throw new AppError("User not found", 404);

  target.password = await bcrypt.hash(req.body.newPassword, 10);
  await target.save();

  await logAudit({
    user: req.user.id,
    action: "PASSWORD_RESET",
    entity: "User",
    entityId: target._id,
    changes: { by: "admin" },
    req,
  });
  res.json({ success: true, data: null });
});