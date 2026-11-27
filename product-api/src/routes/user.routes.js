const router = require("express").Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { PERMISSIONS: P } = require("../config/permissions");
const v = require("../validators/user.validator");
const c = require("../controllers/user.controller");

router.use(auth);

router.get("/", authorize(P.USER_VIEW), c.listUsers);
router.post("/", authorize(P.USER_CREATE), validate(v.createUser), c.createUser);
router.put("/:id", authorize(P.USER_EDIT), validate(v.updateUser), c.updateUser);
router.post("/:id/reset-password", authorize(P.USER_EDIT), validate(v.resetPassword), c.resetPassword);

module.exports = router;