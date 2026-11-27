const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    permissions: [{ type: String, trim: true, match: /^[A-Z][A-Z0-9_]{1,63}$/ }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Role", roleSchema);