const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Protect routes by validating Bearer JWT token and attaching req.user.
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized, missing authentication token'));
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      res.status(401);
      return next(new Error('Not authorized, user account no longer exists'));
    }
    req.user = user;
    return next();
  } catch (err) {
    res.status(401);
    return next(new Error('Not authorized, invalid or expired token'));
  }
};

module.exports = { protect };
