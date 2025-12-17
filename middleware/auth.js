const jwt = require('jsonwebtoken');
const User = require('../models/User');

// 1. Protect Middleware (Login Required)
const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in headers (Standard Bearer token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } 
    // Check if token is in custom header (common in some React setups)
    else if (req.headers['auth-token']) {
      token = req.headers['auth-token'];
    }

    if (!token) {
      return res.status(401).json({ error: 'Not authorized, no token' });
    }

    // Verify Token
    // Use process.env.JWT_SECRET or fallback to your hardcoded secret
    const secret = process.env.JWT_SECRET || 'secret_ecom'; 
    const decoded = jwt.verify(token, secret);

    // Handle different token payloads (some use {id:..}, others {user:{id:..}})
    const userId = decoded.id || (decoded.user && decoded.user.id);

    if (!userId) {
        return res.status(401).json({ error: 'Invalid Token Structure' });
    }

    // Get User from DB (exclude password)
    req.user = await User.findById(userId).select('-password');
    
    if (!req.user) {
      return res.status(401).json({ error: 'User not found' });
    }

    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error.message);
    res.status(401).json({ error: 'Not authorized, token failed' });
  }
};

// 2. Admin Middleware (Admin Role Required)
// You MUST use this after 'protect', e.g.: router.get('/', protect, admin, getOrders)
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ error: 'Not authorized as an admin' });
  }
};

module.exports = { protect, admin };