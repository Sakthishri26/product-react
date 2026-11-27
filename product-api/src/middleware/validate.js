const AppError = require("../utils/AppError");

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body ?? {}, {
    abortEarly: false,                  
    stripUnknown: true,                 
    errors: { wrap: { label: false } }, 
  });

  if (error) {
    return next(new AppError(error.details.map((d) => d.message).join(", "), 400));
  }

  req.body = value; 
  next();
};

module.exports = validate;