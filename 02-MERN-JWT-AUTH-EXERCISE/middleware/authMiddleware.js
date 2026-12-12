const jwt = require("jsonwebtoken");
const User = require("../model/userSchema");

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const protect = async (req, res, next) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) {
      return next(createHttpError("Not authorized, please login", 401));
    }

    if (!process.env.JWT_SECRET) {
      return next(new Error("JWT_SECRET is not defined in environment variables"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load fresh user from DB on every request so deleted users or role changes take effect immediately
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(createHttpError("User no longer exists", 401));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(createHttpError("Access denied: ADMIN role required", 403));
    }
    next();
  };
};

const ownProfileOrAdmin = (req, res, next) => {
  if (
    req.user &&
    (req.user.role === "ADMIN" || req.user._id.toString() === req.params.id)
  ) {
    return next();
  }

  return next(
    createHttpError("Access denied: you can only access your own profile", 403)
  );
};

module.exports = {
  protect,
  authorizeRoles,
  ownProfileOrAdmin,
};
