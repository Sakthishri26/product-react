const XLSX = require("xlsx");
const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

// 1. Sales Summary: total orders and revenue by day, with date filter
exports.getSalesSummary = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const match = { status: { $ne: "Cancelled" } };

  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) match.createdAt.$lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  const summary = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: "$orderTotal" },
      },
    },
    { $sort: { _id: -1 } },
    {
      $project: {
        _id: 0,
        date: "$_id",
        totalOrders: 1,
        totalRevenue: 1,
      },
    },
  ]);

  res.status(200).json({ success: true, data: summary });
});

// 2. Top 5 Selling Products by Quantity
exports.getTopProducts = asyncHandler(async (req, res) => {
  const topProducts = await Order.aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        productName: { $first: "$items.productName" },
        totalQuantity: { $sum: "$items.quantity" },
        totalRevenue: { $sum: "$items.lineTotal" },
      },
    },
    { $sort: { totalQuantity: -1 } },
    { $limit: 5 },
    {
      $project: {
        _id: 0,
        productId: "$_id",
        productName: 1,
        totalQuantity: 1,
        totalRevenue: 1,
      },
    },
  ]);

  res.status(200).json({ success: true, data: topProducts });
});

// 3. Revenue per Category
exports.getCategoryRevenue = asyncHandler(async (req, res) => {
  const categoryRevenue = await Order.aggregate([
    { $match: { status: { $ne: "Cancelled" } } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.category",
        totalRevenue: { $sum: "$items.lineTotal" },
        itemsSold: { $sum: "$items.quantity" },
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "categoryInfo",
      },
    },
    {
      $project: {
        _id: 0,
        categoryId: "$_id",
        categoryName: {
          $ifNull: [{ $arrayElemAt: ["$categoryInfo.name", 0] }, "Uncategorized"],
        },
        totalRevenue: 1,
        itemsSold: 1,
      },
    },
    { $sort: { totalRevenue: -1 } },
  ]);

  res.status(200).json({ success: true, data: categoryRevenue });
});

// 4. Low Stock List: products below minimum level (using Product.qty <= 5)
exports.getLowStockProducts = asyncHandler(async (req, res) => {
  const lowStock = await Product.aggregate([
    {
      $addFields: {
        currentStock: { $ifNull: ["$qty", 0] },
        minLevel: { $ifNull: ["$minStock", 5] },
      },
    },
    {
      $match: {
        $expr: { $lte: ["$currentStock", "$minLevel"] },
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "category",
        foreignField: "_id",
        as: "categoryInfo",
      },
    },
    {
      $project: {
        name: 1,
        currentStock: 1,
        minLevel: 1,
        categoryName: {
          $ifNull: [{ $arrayElemAt: ["$categoryInfo.name", 0] }, "-"],
        },
      },
    },
    { $sort: { currentStock: 1 } },
  ]);

  res.status(200).json({ success: true, data: lowStock });
});

// 5. Dashboard Cards: Today's orders, Today's revenue, Pending orders
exports.getDashboardCards = asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [result] = await Order.aggregate([
    {
      $facet: {
        today: [
          {
            $match: {
              createdAt: { $gte: startOfToday },
              status: { $ne: "Cancelled" },
            },
          },
          {
            $group: {
              _id: null,
              todaysOrders: { $sum: 1 },
              todaysRevenue: { $sum: "$orderTotal" },
            },
          },
        ],
        pending: [
          { $match: { status: "Pending" } },
          { $count: "pendingOrders" },
        ],
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      todaysOrders: result.today[0]?.todaysOrders || 0,
      todaysRevenue: result.today[0]?.todaysRevenue || 0,
      pendingOrders: result.pending[0]?.pendingOrders || 0,
    },
  });
});

// 6. Excel Export for Sales Summary
exports.exportSalesSummary = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const match = { status: { $ne: "Cancelled" } };

  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(`${startDate}T00:00:00.000Z`);
    if (endDate) match.createdAt.$lte = new Date(`${endDate}T23:59:59.999Z`);
  }

  const rows = await Order.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        "Total Orders": { $sum: 1 },
        "Total Revenue (INR)": { $sum: "$orderTotal" },
      },
    },
    { $sort: { _id: -1 } },
    {
      $project: {
        _id: 0,
        Date: "$_id",
        "Total Orders": 1,
        "Total Revenue (INR)": 1,
      },
    },
  ]);

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sales Summary");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  res.setHeader(
    "Content-Disposition",
    'attachment; filename="sales-summary.xlsx"'
  );
  res.setHeader(
    "Content-Type",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  );
  res.send(buffer);
});
