const router = require("express").Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { PERMISSIONS: P } = require("../config/permissions");
const v = require("../validators/product.validator");
const c = require("../controllers/product.controller");

router.use(auth);

router.get("/", authorize(P.PRODUCT_VIEW), c.listProducts);
router.get("/summary", authorize(P.PRODUCT_VIEW), c.getSummary); 
router.get("/:id", authorize(P.PRODUCT_VIEW), c.getProduct);
router.post("/", authorize(P.PRODUCT_CREATE), validate(v.createProduct), c.createProduct);
router.put("/:id", authorize(P.PRODUCT_EDIT), validate(v.updateProduct), c.updateProduct);
router.delete("/:id", authorize(P.PRODUCT_DELETE), c.deleteProduct);

module.exports = router;