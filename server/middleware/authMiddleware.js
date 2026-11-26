const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verify JWT access token from Authorization header and attach req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const err = new Error('Not authorized, access token missing');
      err.statusCode = 401;
      return next(err);
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);
    if (!user) {
      const err = new Error('User belonging to this token no longer exists');
      err.statusCode = 401;
      return next(err);
    }

    req.user = user;
    next();
  } catch (error) {
    error.statusCode = 401;
    next(error);
  }
};

/**
 * Restrict route access to specific user roles (RBAC).
 */
const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const err = new Error(
        `Access denied. Allowed roles: ${roles.join(', ')}`
      );
      err.statusCode = 403;
      return next(err);
    }
    next();
  };
};

module.exports = { protect, allowRoles };
