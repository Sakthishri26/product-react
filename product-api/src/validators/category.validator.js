const { Joi, str } = require("./common");

const description = Joi.string().trim().max(300).allow("").label("Description");

exports.createCategory = Joi.object({ name: str("Name", 60).required(), description });

exports.updateCategory = Joi.object({ name: str("Name", 60), description })
  .min(1)
  .messages({ "object.min": "Provide at least one field to update" });