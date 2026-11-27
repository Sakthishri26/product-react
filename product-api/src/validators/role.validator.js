const { Joi, str } = require("./common");

const permissionName = Joi.string()
  .pattern(/^[A-Z][A-Z0-9_]{1,63}$/)
  .messages({ "string.pattern.base": "Permission names must use uppercase letters, numbers, and underscores" });
const permissions = Joi.array()
  .items(permissionName)
  .unique()
  .label("Permissions");

exports.createPermission = Joi.object({ name: permissionName.required() });
exports.updatePermission = Joi.object({
  name: permissionName,
  label: Joi.string().trim().min(1).max(64),
})
  .xor("name", "label")
  .messages({
    "object.missing": "Provide a new permission key or display label",
    "object.xor": "Provide either a new permission key or display label",
  });

exports.createRole = Joi.object({
  name: str("Name", 50).required(),
  permissions: permissions.default([]),
});

exports.updateRole = Joi.object({ name: str("Name", 50), permissions })
  .min(1)
  .messages({ "object.min": "Provide at least one field to update" });