const Joi = require('joi');

const createCustomerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  address: Joi.string().trim().min(3).max(300).required(),
});

const updateCustomerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  phone: Joi.string().trim().min(7).max(20),
  address: Joi.string().trim().min(3).max(300),
  isActive: Joi.boolean(),
});

module.exports = {
  createCustomerSchema,
  updateCustomerSchema,
};
