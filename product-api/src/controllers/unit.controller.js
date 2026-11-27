const Unit = require("../models/Unit");
const createMasterController = require("../utils/createMasterController");

module.exports = createMasterController({
  Model: Unit,
  entity: "Unit",
  productField: "unit",
  fields: ["name", "code"],
});