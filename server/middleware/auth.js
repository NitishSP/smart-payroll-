const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;
    
    // Get token from header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    // Check if token exists
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'You are not logged in. Please log in to access this resource.'
      });
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if user still exists
    const user = await User.findById(decoded.id).populate('employeeId companyId');
    
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'The user belonging to this token no longer exists.'
      });
    }
    
    // Attach user to request (with companyId from token for faster access)
    req.user = user;
    req.user.tokenCompanyId = decoded.companyId; // CompanyId from token
    
    // Check if user is active
    if (!user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Your account has been deactivated. Please contact administrator.'
      });
    }
    
    // Check if user changed password after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        status: 'error',
        message: 'User recently changed password. Please log in again.'
      });
    }
    
    // Grant access to protected route
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid token. Please log in again.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'error',
        message: 'Your token has expired. Please log in again.'
      });
    }
    
    return res.status(500).json({
      status: 'error',
      message: 'Authentication failed',
      error: error.message
    });
  }
};

// Restrict routes to specific roles
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: 'You do not have permission to perform this action'
      });
    }
    next();
  };
};

// Check if user belongs to the same company
exports.checkCompanyAccess = (req, res, next) => {
  const userCompanyId = req.user.companyId?._id?.toString() || req.user.companyId?.toString();
  const requestCompanyId = req.body.companyId || req.params.companyId || req.query.companyId;
  
  // Admin can access all companies (optional - based on business logic)
  if (req.user.role === 'admin' && !req.user.companyId) {
    return next();
  }
  
  // Check if company ID matches
  if (requestCompanyId && userCompanyId !== requestCompanyId.toString()) {
    return res.status(403).json({
      status: 'error',
      message: 'You do not have access to this company data'
    });
  }
  
  next();
};

// Check if user can access employee data
exports.checkEmployeeAccess = async (req, res, next) => {
  try {
    const employeeId = req.params.employeeId || req.params.id || req.body.employeeId;
    
    // Admins and accountants can access all employee data
    if (req.user.role === 'admin' || req.user.role === 'accountant') {
      return next();
    }
    
    // Employees can only access their own data
    if (req.user.role === 'employee') {
      const userEmployeeId = req.user.employeeId?._id?.toString() || req.user.employeeId?.toString();
      
      if (employeeId && userEmployeeId !== employeeId.toString()) {
        return res.status(403).json({
          status: 'error',
          message: 'You can only access your own data'
        });
      }
    }
    
    next();
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Access check failed',
      error: error.message
    });
  }
};
