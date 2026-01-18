const jwt = require('jsonwebtoken');

// Generate JWT token
exports.generateToken = (id, companyId, expiresIn = process.env.JWT_EXPIRE) => {
  return jwt.sign({ id, companyId }, process.env.JWT_SECRET, {
    expiresIn
  });
};

// Generate refresh token
exports.generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE
  });
};

// Verify token
exports.verifyToken = (token, secret = process.env.JWT_SECRET) => {
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

// Decode token without verification (for debugging)
exports.decodeToken = (token) => {
  return jwt.decode(token);
};
