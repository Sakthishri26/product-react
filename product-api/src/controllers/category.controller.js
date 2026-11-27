const Category = require("../models/Category");
const createMasterController = require("../utils/createMasterController");

module.exports = createMasterController({
  Model: Category,
  entity: "Category",
  productField: "category",
  fields: ["name", "description"],
});