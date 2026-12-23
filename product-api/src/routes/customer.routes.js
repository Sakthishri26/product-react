const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  createCustomerSchema,
  updateCustomerSchema,
} = require('../validators/customer.validator');

router.use(protect);

router
  .route('/')
  .get(authorize('CUSTOMER_VIEW'), customerController.getCustomers)
  .post(
    authorize('CUSTOMER_CREATE'),
    validate(createCustomerSchema),
    customerController.createCustomer
  );

router
  .route('/:id')
  .get(authorize('CUSTOMER_VIEW'), customerController.getCustomer)
  .put(
    authorize('CUSTOMER_EDIT'),
    validate(updateCustomerSchema),
    customerController.updateCustomer
  )
  .delete(authorize('CUSTOMER_DELETE'), customerController.deleteCustomer);

module.exports = router;
