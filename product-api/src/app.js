const express = require("express");
const cors = require("cors");
const { notFound, errorHandler } = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ success: true, data: { status: "ok" } }));

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/roles", require("./routes/role.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/units", require("./routes/unit.routes"));
app.use("/api/audit-logs", require("./routes/auditLog.routes"));

app.use(notFound);     
app.use(errorHandler); 

module.exports = app;