const { Joi, str, email, password, required } = require("./common");

exports.register = Joi.object({
  name: str("Name").required(),
  email: email().required(),
  password: password().required(),
});

exports.login = Joi.object({
  email: email().required(),
  password: Joi.string().required().label("Password").messages(required("Password")),
});

exports.updateMe = Joi.object({
  name: str("Name"),
  profileImage: Joi.string()
    .max(700000)
    .pattern(/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/)
    .messages({
      "string.max": "Profile image must be 512 KB or smaller",
      "string.pattern.base": "Profile image must be a JPG, PNG, or WebP image",
    }),
}).min(1);

exports.changePassword = Joi.object({
  oldPassword: Joi.string().required().label("Old password").messages(required("Old password")),
  newPassword: password("New password").required(),
});