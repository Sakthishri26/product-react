const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Role = require("../models/Role");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { logAudit } = require("../utils/auditLogger");

const createToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1d" });


const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isActive: user.isActive,
  profileImage: user.profileImage || null,
  role: user.role ? user.role.name : null,
  permissions: user.role ? user.role.permissions : [],
});


exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    throw new AppError("Email already exists", 400);
  }
  const staff = await Role.findOne({ name: "Staff" });
  if (!staff) throw new AppError("Roles are not set up. Run npm run seed", 500);

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: staff._id,
  });
  await user.populate("role");

  await logAudit({
    user,
    action: "CREATE",
    entity: "User",
    entityId: user._id,
    changes: { name, email, role: staff.name },
    req,
  });
  res.status(201).json({ success: true, data: { user: publicUser(user) } });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).populate("role");
  const match = user ? await bcrypt.compare(password, user.password) : false;

  
  if (!match) {
    await logAudit({
      user,
      action: "LOGIN_FAILED",
      entity: "User",
      entityId: user?._id,
      changes: { email, reason: user ? "wrong password" : "unknown email" },
      req,
    });
    throw new AppError("Invalid email or password", 401);
  }

  
  if (!user.isActive) {
    await logAudit({
      user,
      action: "LOGIN_FAILED",
      entity: "User",
      entityId: user._id,
      changes: { email, reason: "account disabled" },
      req,
    });
    throw new AppError("Your account is disabled", 403);
  }

  await User.updateOne({ _id: user._id }, { lastLogin: new Date() });
  await logAudit({ user, action: "LOGIN", entity: "User", entityId: user._id, req });

  res.json({ success: true, data: { token: createToken(user), user: publicUser(user) } });
});


exports.logout = asyncHandler(async (req, res) => {
  await logAudit({
    user: req.user.id,
    action: "LOGOUT",
    entity: "User",
    entityId: req.user.id,
    req,
  });
  res.json({ success: true, data: null });
});

exports.getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate("role");
  if (!user) throw new AppError("User not found", 401);
  res.json({ success: true, data: { user: publicUser(user) } });
});

exports.updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate("role");
  if (!user) throw new AppError("User not found", 401);

  const changes = {};
  if (req.body.name !== undefined && req.body.name !== user.name) {
    changes.name = { from: user.name, to: req.body.name };
    user.name = req.body.name;
  }
  if (req.body.profileImage !== undefined && req.body.profileImage !== user.profileImage) {
    changes.profileImage = "updated";
    user.profileImage = req.body.profileImage;
  }

  if (Object.keys(changes).length > 0) {
    await user.save();
    await logAudit({
      user,
      action: "UPDATE",
      entity: "User",
      entityId: user._id,
      changes,
      req,
    });
  }
  res.json({ success: true, data: { user: publicUser(user) } });
});

exports.changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id);
  const match = user ? await bcrypt.compare(oldPassword, user.password) : false;

  if (!match) throw new AppError("Old password is incorrect", 400);

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  await logAudit({
    user,
    action: "PASSWORD_RESET",
    entity: "User",
    entityId: user._id,
    changes: { by: "self" },
    req,
  });
  res.json({ success: true, data: null });
});