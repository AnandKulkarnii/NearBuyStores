// middleware/authMiddleware.js
const jwt = require("jsonwebtoken"); // Add this at the top
const prisma = require("../models/prismaClient");

const authMiddleware = (roles) => {
  return async (req, res, next) => {
    try {
      console.log("Auth Headers:", req.headers); // Debug log

      const token = req.headers.authorization?.split(" ")[1];
      console.log("Received Token:", token); // Debug log

      if (!token) {
        return res.status(401).json({ message: "No token provided" });
      }

      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded Token:", decoded); // Debug log

        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
        });

        if (!user) {
          return res.status(401).json({ message: "User not found" });
        }

        // Convert roles to uppercase for comparison
        const userRole = user.role.toUpperCase();
        const allowedRoles = roles.map((role) => role.toUpperCase());

        if (!allowedRoles.includes(userRole)) {
          return res.status(403).json({
            message: `Access denied. User role: ${userRole}, Required roles: ${allowedRoles.join(
              ", "
            )}`,
          });
        }

        req.user = user;
        next();
      } catch (jwtError) {
        console.error("JWT Verification Error:", jwtError);
        return res.status(401).json({
          message: "Authentication failed",
          error: jwtError.message,
        });
      }
    } catch (error) {
      console.error("Auth Middleware Error:", error);
      res.status(500).json({
        message: "Server error",
        error: error.message,
      });
    }
  };
};

module.exports = authMiddleware;
