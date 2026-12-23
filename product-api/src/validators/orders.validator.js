const Joi = require('joi');

const createOrderSchema = Joi.object({
  customer: Joi.string().hex().length(24).required().messages({
    'any.required': 'Please select a customer',
    'string.empty': 'Please select a customer',
  }),
  customerName: Joi.string().trim().min(1).max(100).required(),
  customerPhone: Joi.string().trim().min(5).max(20).required(),
  customerAddress: Joi.string().trim().allow('', null),
  items: Joi.array()
    .items(
      Joi.object({
        product: Joi.string().hex().length(24).required(),
        quantity: Joi.number().integer().min(1).required(),
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'Please add at least one product to the order',
    }),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string().valid('Shipped', 'Delivered').required(),
});

module.exports = { createOrderSchema, updateOrderStatusSchema };
