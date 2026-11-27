const router = require("express").Router();
const auth = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const validate = require("../middleware/validate");
const { PERMISSIONS: P } = require("../config/permissions");
const v = require("../validators/role.validator");
const c = require("../controllers/role.controller");

router.use(auth, authorize(P.ROLE_MANAGE)); 

router.get("/", c.listRoles);
router.get("/permissions", c.listPermissions); 
router.post("/permissions", validate(v.createPermission), c.createPermission);
router.put("/permissions/:name", validate(v.updatePermission), c.updatePermission);
router.delete("/permissions/:name", c.deletePermission);
router.post("/", validate(v.createRole), c.createRole);
router.put("/:id", validate(v.updateRole), c.updateRole);

module.exports = router;