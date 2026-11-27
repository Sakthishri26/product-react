const Joi = require("joi");

const required = (label) => ({
  "any.required": `${label} is required`,
  "string.empty": `${label} is required`,
});

const str = (label, max = 100) =>
  Joi.string().trim().max(max).label(label).messages({
    ...required(label),
    "string.base": `${label} must be text`,
    "string.max": `${label} must be at most ${max} characters`,
  });

const objectId = (label) =>
  Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .label(label)
    .messages({ ...required(label), "string.pattern.base": `${label} must be a valid id` });

const email = () =>
  Joi.string()
    .trim()
    .lowercase()
    .email({ tlds: { allow: false } })
    .label("Email")
    .messages({ ...required("Email"), "string.email": "Enter a valid email" });

const password = (label = "Password") =>
  Joi.string()
    .min(6)
    .label(label)
    .messages({ ...required(label), "string.min": `${label} must be at least 6 characters` });

module.exports = { Joi, str, objectId, email, password, required };