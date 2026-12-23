const { Joi, objectId } = require("./common");

exports.createEntry = Joi.object({
  product: objectId("Product").required(),
  action: Joi.string().valid("ADD", "REMOVE").required().label("Action").messages({
    "any.only": "Action must be ADD or REMOVE",
    "any.required": "Action is required",
  }),
  quantity: Joi.number().integer().min(1).required().label("Count").messages({
    "number.base": "Count must be a number",
    "number.integer": "Count must be a whole number",
    "number.min": "Count must be at least 1",
    "any.required": "Count is required",
  }),
});