const LIST = [
  "PRODUCT_VIEW",
  "PRODUCT_CREATE",
  "PRODUCT_EDIT",
  "PRODUCT_DELETE",
  "USER_VIEW",
  "USER_CREATE",
  "USER_EDIT",
  "ROLE_MANAGE",
  "MASTER_VIEW",
  "MASTER_MANAGE",
  "AUDIT_VIEW",
];

// { PRODUCT_VIEW: "PRODUCT_VIEW", ... }
const PERMISSIONS = Object.fromEntries(LIST.map((p) => [p, p]));

module.exports = { PERMISSIONS, ALL_PERMISSIONS: LIST };