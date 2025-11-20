const jwt = require('jsonwebtoken');
const prisma = require('../models/prismaClient');


const authMiddleware = (roles) => {
  return async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    console.log(token)
    // if (!token) {
    //   return res.status(401).json({ message: 'No token provided' });
    // }

    try {
      // Check if the token is blacklisted
    //   const isBlacklisted = await prisma.tokenBlacklist.findUnique({
    //     where: { token },
    //   });
    //   if (isBlacklisted) {
    //     return res.status(401).json({ message: 'Token is blacklisted' });
    //   }

      // Verify the token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("value",decoded);
      // Find user associated with the token
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
      });

      if (!user) {
        return res.status(401).json({ message: 'User not found' });
      }

      // Check if the user's role is allowed
      if (!roles.includes(user.role)) {
        return res.status(403).json({ message: 'Forbidden' });
      }

      req.user = user;
      next();

    } catch (error) {
    //   console.error('Authentication error:', error);
      res.status(401).json({ message: 'Invalid or expired token' });
    }
  };
};

module.exports = authMiddleware;
