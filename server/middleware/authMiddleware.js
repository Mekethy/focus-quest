const jwt = require('jsonwebtoken');
require('dotenv').config();

// Authentication middleware used to protect routes that require a logged-in user
const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // Check if the Authorization header exists
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    // Extract the token
    const token = authHeader.split(' ')[1];

    // Verify the token using the secret key, will throw an error if invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user data from the token to the request object
    req.user = {
      id: decoded.id,
      email: decoded.email,
      username: decoded.username,
    };

    next(); // Continue to the next middleware or route handler
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token has expired. Please log in again.' });
    }
    return res.status(401).json({ message: 'Invalid token.' });
  }
};

module.exports = authMiddleware;