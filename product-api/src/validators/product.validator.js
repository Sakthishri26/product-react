const { Joi, str, objectId } = require("./common");

const base = Joi.object({
  name: str("Name"),
  category: objectId("Category"),
  unit: objectId("Unit"),
  price: Joi.number().positive().label("Price").messages({
    "number.base": "Price must be a number",
    "number.positive": "Price must be a positive number",
    "any.required": "Price is required",
  }),
  qty: Joi.number().integer().min(0).label("Quantity").messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be a whole number",
    "number.min": "Quantity can't be negative",
  }),
});


exports.createProduct = base
  .fork(["name", "category", "unit", "price"], (s) => s.required())
  .fork(["qty"], (s) => s.default(0));


exports.updateProduct = base
  .min(1)
  .messages({ "object.min": "Provide at least one field to update" });