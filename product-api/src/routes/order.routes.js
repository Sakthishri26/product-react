const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  createOrderSchema,
  updateOrderStatusSchema,
} = require('../validators/orders.validator');

router.use(protect);

router
  .route('/')
  .get(authorize('ORDER_VIEW'), orderController.getOrders)
  .post(
    authorize('ORDER_CREATE'),
    validate(createOrderSchema),
    orderController.createOrder
  );

router.get('/:id', authorize('ORDER_VIEW'), orderController.getOrderById);

router.patch(
  '/:id/status',
  authorize('ORDER_STATUS'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

router.patch(
  '/:id/cancel',
  authorize('ORDER_CANCEL'),
  orderController.cancelOrder
);

module.exports = router;
