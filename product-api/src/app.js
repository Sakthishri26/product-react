const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { loginLimiter } = require("./middleware/rateLimiter");
const customerRoutes = require('./routes/customer.routes');

const app = express();


const allowedOrigins = (
  process.env.CLIENT_URL ||
  process.env.FRONTEND_URL ||
  "http://localhost:5173,http://localhost:5174"
)
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);


app.use(helmet());                    
app.use(cors({ origin: allowedOrigins }));
app.use(morgan("dev"));               
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ success: true, data: { status: "ok" } }));

app.use("/api/auth/login", loginLimiter); 

app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/products", require("./routes/product.routes"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/roles", require("./routes/role.routes"));
app.use("/api/categories", require("./routes/category.routes"));
app.use("/api/units", require("./routes/unit.routes"));
app.use('/api/customers', customerRoutes);
app.use("/api/audit-logs", require("./routes/auditLog.routes"));
app.use("/api/inventory", require("./routes/inventory.routes"));
app.use("/api/orders", require("./routes/order.routes"));
app.use("/api/reports", require("./routes/report.routes"));



app.use(notFound);
app.use(errorHandler); 

module.exports = app;