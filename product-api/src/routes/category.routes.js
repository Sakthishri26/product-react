const router = require("express").Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { PERMISSIONS: P } = require("../config/permissions");
const v = require("../validators/category.validator");
const c = require("../controllers/category.controller");

router.use(auth);

router.get("/", authorize(P.MASTER_VIEW), c.list);
router.post("/", authorize(P.MASTER_MANAGE), validate(v.createCategory), c.create);
router.put("/:id", authorize(P.MASTER_MANAGE), validate(v.updateCategory), c.update);
router.patch("/:id/activate", authorize(P.MASTER_MANAGE), c.activate);
router.patch("/:id/deactivate", authorize(P.MASTER_MANAGE), c.deactivate);
router.delete("/:id", authorize(P.MASTER_MANAGE), c.remove);

module.exports = router;