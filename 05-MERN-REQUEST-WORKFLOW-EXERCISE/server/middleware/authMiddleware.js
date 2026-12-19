const jwt = require('jsonwebtoken');
const User = require('../model/userSchema');

function fail(status, message) {
  const error = new Error(message);
  error.statusCode = status;
  throw error;
}

async function protect(req, res, next) {
  try {
    const token = req.cookies?.token;
    if (!token) return fail(401, 'Not authorized, please login');
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); }
    catch (error) {
      if (error.name === 'TokenExpiredError') return fail(401, 'Token expired, please login again');
      return fail(401, 'Invalid token');
    }
    const user = await User.findById(payload.id);
    if (!user) return fail(401, 'User no longer exists');
    req.user = user;
    return next();
  } catch (error) { return next(error); }
}

function authorizeRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) return next(Object.assign(new Error(`Access denied: ${role} role required`), { statusCode: 403 }));
    return next();
  };
}

module.exports = { protect, authorizeRole };
