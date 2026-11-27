const router = require("express").Router();
const auth = require("../middleware/auth");
const validate = require("../middleware/validate");
const v = require("../validators/auth.validator");
const c = require("../controllers/auth.controller");

router.post("/register", validate(v.register), c.register);
router.post("/login", validate(v.login), c.login);
router.post("/logout", auth, c.logout);
router.get("/me", auth, c.getMe);
router.put("/me", auth, validate(v.updateMe), c.updateMe);
router.put("/password", auth, validate(v.changePassword), c.changePassword);

module.exports = router;