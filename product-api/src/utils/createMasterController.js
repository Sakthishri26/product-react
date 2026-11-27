const Product = require("../models/Product");
const AppError = require("./appError");
const asyncHandler = require("./asyncHandler");
const { logAudit, diff } = require("./auditLogger");

function pick(doc, fields) {
  const result = {};
  for (const field of fields) {
    result[field] = doc[field];
  }
  return result;
}

function createMasterController({ Model, entity, productField, fields }) {
  const list = asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.active === "true") filter.isActive = true;
    if (req.query.active === "false") filter.isActive = false;

    const data = await Model.find(filter).sort({ name: 1 });
    res.json({ success: true, data });
  });

  const create = asyncHandler(async (req, res) => {
    const doc = await Model.create(req.body); 
    await logAudit({
      user: req.user.id,
      action: "CREATE",
      entity,
      entityId: doc._id,
      changes: pick(doc, fields),
      req,
    });
    res.status(201).json({ success: true, data: doc });
  });

  const update = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new AppError(`${entity} not found`, 404);

    const before = doc.toObject();
    Object.assign(doc, req.body);
    await doc.save();

    const changes = diff(before, doc.toObject(), fields);
    if (Object.keys(changes).length > 0) {
      await logAudit({
        user: req.user.id,
        action: "UPDATE",
        entity,
        entityId: doc._id,
        changes,
        req,
      });
    }
    res.json({ success: true, data: doc });
  });

  const setActive = (active) =>
    asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw new AppError(`${entity} not found`, 404);

      if (doc.isActive !== active) {
        doc.isActive = active;
        await doc.save();
        await logAudit({
          user: req.user.id,
          action: active ? "ENABLE" : "DISABLE",
          entity,
          entityId: doc._id,
          req,
        });
      }
      res.json({ success: true, data: doc });
    });

  const remove = asyncHandler(async (req, res) => {
    const doc = await Model.findById(req.params.id);
    if (!doc) throw new AppError(`${entity} not found`, 404);

    const inUse = await Product.exists({ [productField]: doc._id });
    if (inUse) {
      throw new AppError(`${entity} is in use`, 400); 
    }

    await doc.deleteOne();
    await logAudit({
      user: req.user.id,
      action: "DELETE",
      entity,
      entityId: doc._id,
      changes: pick(doc, fields),
      req,
    });
    res.json({ success: true, data: null });
  });

  return { list, create, update, activate: setActive(true), deactivate: setActive(false), remove };
}

module.exports = createMasterController;