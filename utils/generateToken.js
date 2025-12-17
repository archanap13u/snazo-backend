const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  // Use environment variable or fallback to a default string for development
  const secret = process.env.JWT_SECRET || 'secret_ecom';
  
  return jwt.sign({ id }, secret, {
    expiresIn: '30d', // Standard expiry time
  });
};

module.exports = generateToken;