const Role = require("../models/Role");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { logAudit } = require("../utils/auditLogger");
const { ALL_PERMISSIONS } = require("../config/permissions");
const Permission = require("../models/Permission");

const SYSTEM_ROLES = ["Admin", "Staff"]; 
const REQUIRED_PERMISSION = "ROLE_MANAGE";

async function validatePermissions(permissions = []) {
  const activePermissions = await Permission.find({
    name: { $in: permissions },
    isActive: true,
  }).distinct("name");
  const invalidPermissions = permissions.filter((permission) => !activePermissions.includes(permission));
  if (invalidPermissions.length > 0) {
    throw new AppError(`Unknown or inactive permissions: ${invalidPermissions.join(", ")}`, 400);
  }
}

exports.listRoles = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await Role.find().sort({ name: 1 }) });
});

exports.listPermissions = asyncHandler(async (req, res) => {
  await Permission.bulkWrite(
    ALL_PERMISSIONS.map((name) => ({
      updateOne: {
        filter: { name },
        update: { $setOnInsert: { name, isSystem: true, isActive: true } },
        upsert: true,
      },
    }))
  );
  const data = await Permission.find({ isActive: true }).sort({ name: 1 });
  res.json({ success: true, data });
});

exports.createPermission = asyncHandler(async (req, res) => {
  const { name } = req.body;
  let permission = await Permission.findOne({ name });
  if (permission?.isActive) throw new AppError("Permission already exists", 409);

  if (permission) {
    permission.isActive = true;
    await permission.save();
  } else {
    permission = await Permission.create({ name });
  }

  await logAudit({
    user: req.user.id,
    action: "CREATE",
    entity: "Permission",
    entityId: permission._id,
    changes: { name },
    req,
  });
  res.status(201).json({ success: true, data: permission });
});

exports.updatePermission = asyncHandler(async (req, res) => {
  const permission = await Permission.findOne({ name: req.params.name, isActive: true });
  if (!permission) throw new AppError("Permission not found", 404);

  if (permission.isSystem) {
    const previousLabel = permission.label || permission.name;
    if (previousLabel !== req.body.label) {
      permission.label = req.body.label;
      await permission.save();
      await logAudit({
        user: req.user.id,
        action: "UPDATE",
        entity: "Permission",
        entityId: permission._id,
        changes: { label: { from: previousLabel, to: permission.label } },
        req,
      });
    }
    return res.json({ success: true, data: permission });
  }

  const { name } = req.body;
  if (name !== permission.name) {
    if (await Permission.exists({ name })) throw new AppError("Permission already exists", 409);

    const roles = await Role.find({ permissions: permission.name });
    for (const role of roles) {
      role.permissions = role.permissions.map((item) => (item === permission.name ? name : item));
      await role.save();
    }

    const previousName = permission.name;
    permission.name = name;
    await permission.save();
    await logAudit({
      user: req.user.id,
      action: "UPDATE",
      entity: "Permission",
      entityId: permission._id,
      changes: { name: { from: previousName, to: name } },
      req,
    });
  }

  res.json({ success: true, data: permission });
});

exports.deletePermission = asyncHandler(async (req, res) => {
  const permission = await Permission.findOne({ name: req.params.name, isActive: true });
  if (!permission) throw new AppError("Permission not found", 404);
  if (permission.name === REQUIRED_PERMISSION) {
    throw new AppError("ROLE_MANAGE is required and can't be removed", 400);
  }

  permission.isActive = false;
  await permission.save();
  await Role.updateMany({ permissions: permission.name }, { $pull: { permissions: permission.name } });
  await logAudit({
    user: req.user.id,
    action: "DELETE",
    entity: "Permission",
    entityId: permission._id,
    changes: { name: permission.name },
    req,
  });
  res.json({ success: true, data: null });
});

exports.createRole = asyncHandler(async (req, res) => {
  await validatePermissions(req.body.permissions);
  const role = await Role.create(req.body);
  await logAudit({
    user: req.user.id,
    action: "CREATE",
    entity: "Role",
    entityId: role._id,
    changes: { name: role.name, permissions: role.permissions },
    req,
  });
  res.status(201).json({ success: true, data: role });
});

exports.updateRole = asyncHandler(async (req, res) => {
  const role = await Role.findById(req.params.id);
  if (!role) throw new AppError("Role not found", 404);

  const { name, permissions } = req.body;
  let added = [];
  let removed = [];
  let renamed = null;

  if (permissions !== undefined) {
   
    await validatePermissions(permissions);
    if (role.name === "Admin" && !permissions.includes(REQUIRED_PERMISSION)) {
      throw new AppError("The Admin role must keep ROLE_MANAGE", 400);
    }
    added = permissions.filter((p) => !role.permissions.includes(p));
    removed = role.permissions.filter((p) => !permissions.includes(p));
    role.permissions = permissions;
  }

  if (name !== undefined && name !== role.name) {
    if (SYSTEM_ROLES.includes(role.name)) {
      throw new AppError("System roles can't be renamed", 400);
    }
    renamed = { from: role.name, to: name };
    role.name = name;
  }

  await role.save();

  const base = { user: req.user.id, entity: "Role", entityId: role._id, req };
  if (added.length > 0 || removed.length > 0) {
    await logAudit({
      ...base,
      action: "PERMISSION_CHANGE",
      changes: { role: role.name, added, removed },
    });
  }
  if (renamed) {
    await logAudit({ ...base, action: "UPDATE", changes: { name: renamed } });
  }

  res.json({ success: true, data: role });
});