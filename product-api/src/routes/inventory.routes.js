const router = require("express").Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { PERMISSIONS: P } = require("../config/permissions");
const v = require("../validators/inventory.validator");
const c = require("../controllers/inventory.controller");

router.use(auth);

router.get("/", authorize(P.INVENTORY_VIEW), c.listEntries);
router.get("/products", authorize(P.INVENTORY_VIEW), c.listProductOptions);
router.post("/", authorize(P.INVENTORY_MANAGE), validate(v.createEntry), c.createEntry);

module.exports = router;