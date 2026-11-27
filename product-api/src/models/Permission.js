const mongoose = require("mongoose");

const permissionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[A-Z][A-Z0-9_]{1,63}$/,
    },
    label: { type: String, trim: true, maxlength: 64 },
    isSystem: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Permission", permissionSchema);
