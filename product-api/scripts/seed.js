require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Role = require("../src/models/Role");
const User = require("../src/models/User");
const Category = require("../src/models/Category");
const Unit = require("../src/models/Unit");
const { PERMISSIONS: P, ALL_PERMISSIONS } = require("../src/config/permissions");

const roles = {
  Admin: ALL_PERMISSIONS,
  Manager: [
    P.PRODUCT_VIEW,
    P.PRODUCT_CREATE,
    P.PRODUCT_EDIT,
    P.PRODUCT_DELETE,
    P.USER_VIEW,
    P.MASTER_VIEW,
    P.INVENTORY_VIEW,
    P.INVENTORY_MANAGE,
  ],
  Staff: [P.PRODUCT_VIEW, P.PRODUCT_CREATE, P.MASTER_VIEW, P.INVENTORY_VIEW],
};

const addedNow = {
  Manager: [P.INVENTORY_VIEW, P.INVENTORY_MANAGE],
  Staff: [P.INVENTORY_VIEW],
};

const categories = ["Electronics", "Books", "Cloth", "Food", "Beauty & fashion"];
const units = [
  { name: "Pieces", code: "PCS" },
  { name: "Kilograms", code: "KG" },
  { name: "Litres", code: "L" },
  { name: "Boxes", code: "BOX" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);

  for (const [name, permissions] of Object.entries(roles)) {
    const role = await Role.findOne({ name });
    if (!role) {
      await Role.create({ name, permissions });
      console.log("Created role:", name);
    } else if (name === "Admin") {
      role.permissions = ALL_PERMISSIONS;
      await role.save();
    } else if (addedNow[name]) {
      await Role.updateOne(
        { _id: role._id },
        { $addToSet: { permissions: { $each: addedNow[name] } } }
      );
    }
  }

  for (const name of categories) {
    const found = await Category.findOne({ name }).collation({
      locale: "en",
      strength: 2,
    });
    if (!found) await Category.create({ name });
  }

  for (const unit of units) {
    if (!(await Unit.exists({ code: unit.code }))) await Unit.create(unit);
  }

  const email = (
    process.env.SEED_ADMIN_EMAIL ||
    process.env.ADMIN_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();
  const password =
    process.env.SEED_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("Missing SEED_ADMIN_EMAIL or SEED_ADMIN_PASSWORD in .env");
  }

  if (!(await User.exists({ email }))) {
    const admin = await Role.findOne({ name: "Admin" });
    await User.create({
      name: process.env.ADMIN_NAME || "Admin",
      email,
      password: await bcrypt.hash(password, 10),
      role: admin._id,
    });
    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  console.log("Seed done");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
