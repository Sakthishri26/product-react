const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");
const protect = require("../middleware/auth");
const authorize = require("../middleware/authorize");

router.use(protect, authorize("REPORT_VIEW"));

router.get("/dashboard", reportController.getDashboardCards);
router.get("/sales-summary", reportController.getSalesSummary);
router.get("/sales-summary/export", reportController.exportSalesSummary);
router.get("/top-products", reportController.getTopProducts);
router.get("/category-revenue", reportController.getCategoryRevenue);
router.get("/low-stock", reportController.getLowStockProducts);

module.exports = router;
