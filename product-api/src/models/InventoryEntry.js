const mongoose = require("mongoose");

const inventoryEntrySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    productName: { type: String, required: true }, // kept in case the product is deleted later
    action: { type: String, enum: ["ADD", "REMOVE"], required: true },
    quantity: { type: Number, required: true, min: 1 }, // how many were added or removed
    totalAfter: { type: Number, required: true },      // the product's total count after this change
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } } // createdAt is the "updated at"
);

inventoryEntrySchema.index({ createdAt: -1 });
inventoryEntrySchema.index({ product: 1, createdAt: -1 });

module.exports = mongoose.model("InventoryEntry", inventoryEntrySchema);