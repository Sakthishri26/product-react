require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const Category = require("../src/models/Category");
const Unit = require("../src/models/Unit");

async function findOrCreateCategory(name, cache) {
  const key = name.toLowerCase();
  if (cache.has(key)) return cache.get(key);

  let category = await Category.findOne({ name }).collation({ locale: "en", strength: 2 });
  if (!category) category = await Category.create({ name });

  cache.set(key, category);
  return category;
}

async function migrate() {
  await mongoose.connect(process.env.MONGO_URI);

  const pieces =
    (await Unit.findOne({ code: "PCS" })) || (await Unit.create({ name: "Pieces", code: "PCS" }));
  const cache = new Map();
  let moved = 0;

  // the native collection is used on purpose: old products hold a plain string in "category",
  // and Mongoose would try to cast it to an ObjectId
  const cursor = Product.collection.find({
    $or: [{ category: { $type: "string" } }, { category: null }], // null also matches a missing field
  });

  for await (const doc of cursor) {
    const text = typeof doc.category === "string" ? doc.category.trim() : "";
    const category = await findOrCreateCategory(text || "Uncategorised", cache);

    await Product.collection.updateOne(
      { _id: doc._id },
      { $set: { category: category._id, unit: doc.unit || pieces._id } }
    );
    moved++;
  }

  const units = await Product.collection.updateMany(
    { unit: null },
    { $set: { unit: pieces._id } }
  );

  console.log(`Products moved to Category records: ${moved}`);
  console.log(`Products given the default unit: ${units.modifiedCount}`);
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error("Migration failed:", err.message);
  process.exit(1);
});