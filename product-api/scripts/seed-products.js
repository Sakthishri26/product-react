require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const Category = require("../src/models/Category");
const Unit = require("../src/models/Unit");
const User = require("../src/models/User");

const catalog = {
  Electronics: ["Laptop", "Smartphone", "Headphones", "Bluetooth Speaker", "Smart Watch", "Power Bank", "USB Cable"],
  Books: ["Novel", "Science Textbook", "Cookbook", "Dictionary", "Comic Book", "Biography", "Notebook"],
  Cloth: ["T-Shirt", "Jeans", "Jacket", "Saree", "Kurta", "Socks", "Cap"],
  Food: ["Rice 5kg", "Wheat Flour", "Tea Powder", "Coffee", "Biscuits", "Olive Oil", "Honey"],
  "Beauty & fashion": ["Lipstick", "Face Cream", "Perfume", "Sunglasses", "Hair Oil", "Nail Polish", "Handbag"],
};

async function run() {
  await mongoose.connect(process.env.MONGO_URI);

  const pieces =
    (await Unit.findOne({ code: "PCS" })) || (await Unit.create({ name: "Pieces", code: "PCS" }));
  const admin = await User.findOne({
    email: (process.env.SEED_ADMIN_EMAIL || "admin@smartmart.com").toLowerCase(),
  });

  let created = 0;
  let n = 0;

  for (const [categoryName, names] of Object.entries(catalog)) {
    let category = await Category.findOne({ name: categoryName }).collation({ locale: "en", strength: 2 });
    if (!category) category = await Category.create({ name: categoryName });

    for (const name of names) {
      n++;
      const exists = await Product.exists({ name, category: category._id }).collation({ locale: "en", strength: 2 });
      if (exists) continue;

      await Product.create({
        name,
        category: category._id,
        unit: pieces._id,
        price: 99 + ((n * 137) % 4900),
        qty: (n * 7) % 45, 
        createdBy: admin?._id,
      });
      created++;
    }
  }

  console.log(`Products added: ${created}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});