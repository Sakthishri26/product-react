const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/appError');

const generateOrderNumber = async () => {
  const lastOrder = await Order.findOne().sort({ createdAt: -1 }).select('orderNumber');
  if (!lastOrder || !lastOrder.orderNumber) return 'ORD-0001';
  const lastNum = parseInt(lastOrder.orderNumber.replace('ORD-', ''), 10) || 0;
  return `ORD-${String(lastNum + 1).padStart(4, '0')}`;
};

// POST /api/orders
exports.createOrder = asyncHandler(async (req, res, next) => {
  const { customer: customerId, items } = req.body;

  const customerDoc = await Customer.findById(customerId);
  if (!customerDoc) {
    return next(new AppError('Selected customer not found.', 404));
  }

  const mergedMap = new Map();
  for (const item of items) {
    const prevQty = mergedMap.get(item.product) || 0;
    mergedMap.set(item.product, prevQty + Number(item.quantity));
  }

  const productIds = Array.from(mergedMap.keys());
  const products = await Product.find({ _id: { $in: productIds } });

  if (products.length !== productIds.length) {
    return next(new AppError('One or more selected products do not exist.', 404));
  }

  const orderItems = [];
  let orderTotal = 0;

  for (const product of products) {
    const orderedQty = mergedMap.get(product._id.toString());
    const available = product.qty ?? 0;

    if (orderedQty > available) {
      return next(
        new AppError(
          `Insufficient stock for "${product.name}". Available: ${available}, Requested: ${orderedQty}`,
          400
        )
      );
    }

    const lineTotal = product.price * orderedQty;
    orderTotal += lineTotal;

    orderItems.push({
      product: product._id,
      productName: product.name,
      category: product.category,
      unitPrice: product.price,
      quantity: orderedQty,
      lineTotal,
    });
  }

  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { qty: -item.quantity },
    });
  }

  const orderNumber = await generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    customer: customerDoc._id,
    customerName: customerDoc.name,
    customerPhone: customerDoc.phone,
    items: orderItems,
    orderTotal,
    status: 'Pending',
    createdBy: req.user._id || req.user.id || req.user.userId,

  });

  res.status(201).json({ success: true, data: order });
});

// GET /api/orders
exports.getOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
  const skip = (page - 1) * limit;
  const { search, status, startDate, endDate } = req.query;

  const filter = {};

  if (search?.trim()) {
    filter.$or = [
      { orderNumber: { $regex: search.trim(), $options: 'i' } },
      { customerName: { $regex: search.trim(), $options: 'i' } },
      { customerPhone: { $regex: search.trim(), $options: 'i' } },
    ];
  }

  if (status) {
    filter.status = status;
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) filter.createdAt.$lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// GET /api/orders/:id
exports.getOrderById = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('customer', 'name phone address');

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  res.status(200).json({ success: true, data: order });
});

// PATCH /api/orders/:id/status
exports.updateOrderStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  const allowedTransitions = {
    Pending: ['Shipped'],
    Shipped: ['Delivered'],
  };

  if (!allowedTransitions[order.status]?.includes(status)) {
    return next(
      new AppError(`Cannot change status from ${order.status} to ${status}.`, 400)
    );
  }

  order.status = status;
  await order.save();

  res.status(200).json({ success: true, data: order });
});

// PATCH /api/orders/:id/cancel
exports.cancelOrder = asyncHandler(async (req, res, next) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  if (order.status !== 'Pending') {
    return next(
      new AppError(
        `A ${order.status} order cannot be cancelled. Only Pending orders can be cancelled.`,
        400
      )
    );
  }

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { qty: item.quantity },
    });
  }

  order.status = 'Cancelled';
  await order.save();

  res.status(200).json({ success: true, data: order });
});
