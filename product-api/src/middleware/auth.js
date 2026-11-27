const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/appError");
const asyncHandler = require("../utils/asyncHandler");

const auth = asyncHandler(async (req, res, next) => {
  const [type, token] = (req.headers.authorization || "").split(" ");
  if (type !== "Bearer" || !token) {
    throw new AppError("No token provided", 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  const user = await User.findById(decoded.id).populate("role");
  if (!user) throw new AppError("User no longer exists", 401);
  if (!user.isActive) throw new AppError("Your account is disabled", 401);

  req.user = {
    id: user._id.toString(),
    name: user.name,
    role: user.role ? user.role.name : null,
    permissions: user.role ? user.role.permissions : [],
  };
  next();
});

module.exports = auth;