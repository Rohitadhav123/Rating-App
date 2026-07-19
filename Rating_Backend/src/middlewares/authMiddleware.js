import jwt from 'jsonwebtoken';

// Middleware to verify the JWT Token
export const verifyToken = (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_dont_use_in_prod');
      req.user = decoded; // { id, role } is now attached to req.user
      
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

// Middleware for Admin access
export const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin role required.' });
  }
};

// Middleware for Store Owner (Admin can also access Store Owner routes usually)
export const isStoreOwner = (req, res, next) => {
  if (req.user && (req.user.role === 'STORE_OWNER' || req.user.role === 'ADMIN')) {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Store Owner role required.' });
  }
};
