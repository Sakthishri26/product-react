const Product = require("../models/Product");
const InventoryEntry = require("../models/InventoryEntry");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");
const { logAudit } = require("../utils/auditLogger");
const { isObjectId, getPagination, paginationMeta } = require("../utils/query");

// the dropdown on the Add form: every product with its current count
exports.listProductOptions = asyncHandler(async (req, res) => {
  const data = await Product.find({}, "name qty unit")
    .populate("unit", "code")
    .collation({ locale: "en" })
    .sort({ name: 1 });
  res.json({ success: true, data });
});

// the list page: newest change first, paginated
exports.listEntries = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.product) {
    if (!isObjectId(req.query.product)) throw new AppError("Invalid product id", 400);
    filter.product = req.query.product;
  }
  if (req.query.action) {
    filter.action = String(req.query.action).toUpperCase();
  }

  const [data, total] = await Promise.all([
    InventoryEntry.find(filter)
      .populate({ path: "product", select: "name unit", populate: { path: "unit", select: "code" } })
      .populate("updatedBy", "name")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit),
    InventoryEntry.countDocuments(filter),
  ]);

  res.json({ success: true, data, pagination: paginationMeta(total, page, limit) });
});

// +10 adds ten to the product's count, -10 removes ten
exports.createEntry = asyncHandler(async (req, res) => {
  const { product: productId, action, quantity } = req.body;

  // ONE atomic update. For REMOVE the filter also needs enough stock,
  // so two people removing at the same moment can never push the count below zero.
  const filter =
    action === "REMOVE" ? { _id: productId, qty: { $gte: quantity } } : { _id: productId };
  const change = action === "ADD" ? quantity : -quantity;

  const product = await Product.findOneAndUpdate(
    filter,
    { $inc: { qty: change } },
    { returnDocument: "after" }
  );

  if (!product) {
    const current = await Product.findById(productId, "qty");
    if (!current) throw new AppError("Product not found", 404);
    throw new AppError(`Not enough stock. Only ${current.qty} available`, 400);
  }

  const entry = await InventoryEntry.create({
    product: product._id,
    productName: product.name,
    action,
    quantity,
    totalAfter: product.qty,
    updatedBy: req.user.id,
  });

  await logAudit({
    user: req.user.id,
    action: "UPDATE",
    entity: "Product",
    entityId: product._id,
    changes: { qty: { from: product.qty - change, to: product.qty }, stock: `${action} ${quantity}` },
    req,
  });

  res.status(201).json({ success: true, data: entry });
});