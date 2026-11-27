const Product = require("../models/Product");
const Category = require("../models/Category");
const Unit = require("../models/Unit");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");
const { logAudit, diff } = require("../utils/auditLogger");
const {
  isObjectId,
  escapeRegex,
  getPagination,
  paginationMeta,
  parseSort,
} = require("../utils/query");

const SORTABLE = ["name", "price", "qty", "createdAt"];
const FIELDS = ["name", "category", "unit", "price", "qty"];

function formatName(name) {
  const trimmed = name.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}


async function productExists(name, category, excludeId) {
  const filter = { name, category };
  if (excludeId) filter._id = { $ne: excludeId };
  return Boolean(await Product.exists(filter).collation({ locale: "en", strength: 2 }));
}

async function assertMaster(Model, id, label) {
  const doc = await Model.findById(id);
  if (!doc || !doc.isActive) {
    throw new AppError(`${label} not found or inactive`, 400);
  }
}

const populateAll = (query) =>
  query
    .populate("category", "name")
    .populate("unit", "name code")
    .populate("createdBy", "name");

exports.listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: "i" };
  }
  if (req.query.category) {
    if (!isObjectId(req.query.category)) throw new AppError("Invalid category id", 400);
    filter.category = req.query.category;
  }

  const sort = parseSort(req.query.sort, SORTABLE);

  const [data, total] = await Promise.all([
    populateAll(Product.find(filter))
      .collation({ locale: "en" })
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ success: true, data, pagination: paginationMeta(total, page, limit) });
});

exports.getSummary = asyncHandler(async (req, res) => {
  const value = { $multiply: ["$price", "$qty"] };

  const [totals] = await Product.aggregate([
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        stockValue: { $sum: value },
        lowStock: { $sum: { $cond: [{ $lte: ["$qty", 5] }, 1, 0] } },
      },
    },
  ]);

  const byCategory = await Product.aggregate([
    { $group: { _id: "$category", value: { $sum: value } } },
    { $lookup: { from: Category.collection.name, localField: "_id", foreignField: "_id", as: "category" } },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    { $project: { _id: 0, category: { $ifNull: ["$category.name", "Other"] }, value: 1 } },
    { $sort: { value: -1 } },
  ]);

  res.json({
    success: true,
    data: {
      totalProducts: totals?.totalProducts || 0,
      stockValue: totals?.stockValue || 0,
      lowStock: totals?.lowStock || 0,
      byCategory,
    },
  });
});

exports.getProduct = asyncHandler(async (req, res) => {
  const product = await populateAll(Product.findById(req.params.id));
  if (!product) throw new AppError("Product not found", 404);
  res.json({ success: true, data: product });
});

exports.createProduct = asyncHandler(async (req, res) => {
  const { name, category, unit, price, qty } = req.body;

  await assertMaster(Category, category, "Category");
  if (unit) await assertMaster(Unit, unit, "Unit");
  if (await productExists(name, category)) {
    throw new AppError("Product already exists", 400);
  }

  const product = await Product.create({
    name: formatName(name),
    category,
    ...(unit ? { unit } : {}),
    price,
    qty,
    createdBy: req.user.id,
  });

  await logAudit({
    user: req.user.id,
    action: "CREATE",
    entity: "Product",
    entityId: product._id,
    changes: { name: product.name, category, ...(unit ? { unit } : {}), price, qty: product.qty },
    req,
  });
  res.status(201).json({ success: true, data: product });
});

exports.updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  const fields = { ...req.body };
  if (fields.name !== undefined) fields.name = formatName(fields.name);

  
  if (fields.category && String(fields.category) !== String(product.category)) {
    await assertMaster(Category, fields.category, "Category");
  }
  if (fields.unit && String(fields.unit) !== String(product.unit)) {
    await assertMaster(Unit, fields.unit, "Unit");
  }

  const name = fields.name ?? product.name;
  const category = fields.category ?? product.category;
  if (await productExists(name, category, product._id)) {
    throw new AppError("Product already exists", 400);
  }

  const before = product.toObject();
  Object.assign(product, fields);
  await product.save();

  const changes = diff(before, product.toObject(), FIELDS);
  if (Object.keys(changes).length > 0) {
    await logAudit({
      user: req.user.id,
      action: "UPDATE",
      entity: "Product",
      entityId: product._id,
      changes,
      req,
    });
  }
  res.json({ success: true, data: product });
});

exports.deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  await product.deleteOne();
  await logAudit({
    user: req.user.id,
    action: "DELETE",
    entity: "Product",
    entityId: product._id,
    changes: { name: product.name, price: product.price, qty: product.qty },
    req,
  });
  res.json({ success: true, data: null });
});