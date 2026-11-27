const { Joi, str, required } = require("./common");

const code = Joi.string().trim().uppercase().max(10).label("Code").messages(required("Code"));

exports.createUnit = Joi.object({ name: str("Name", 60).required(), code: code.required() });

exports.updateUnit = Joi.object({ name: str("Name", 60), code })
  .min(1)
  .messages({ "object.min": "Provide at least one field to update" });