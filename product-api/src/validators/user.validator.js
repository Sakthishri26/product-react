const { Joi, str, objectId, email, password } = require("./common");

exports.createUser = Joi.object({
  name: str("Name").required(),
  email: email().required(),
  password: password().required(),
  role: objectId("Role").required(),
});

exports.updateUser = Joi.object({
  name: str("Name"),
  role: objectId("Role"),
  isActive: Joi.boolean().label("Status"),
})
  .min(1)
  .messages({ "object.min": "Provide at least one field to update" });

exports.resetPassword = Joi.object({ newPassword: password("New password").required() });