const mongoose = require("mongoose");

const ACTIONS = [
  "CREATE",
  "UPDATE",
  "DELETE",
  "LOGIN",
  "LOGIN_FAILED",
  "LOGOUT",
  "ENABLE",
  "DISABLE",
  "PASSWORD_RESET",
  "PERMISSION_CHANGE",
];
const ENTITIES = ["Product", "User", "Role", "Permission", "Category", "Unit"];

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, 
    action: { type: String, enum: ACTIONS, required: true },
    entity: { type: String, enum: ENTITIES, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
    changes: { type: mongoose.Schema.Types.Mixed }, 
    ipAddress: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } } 
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ entity: 1, action: 1 });

module.exports = mongoose.model("AuditLog", auditLogSchema);