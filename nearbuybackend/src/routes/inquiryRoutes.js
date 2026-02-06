const express = require("express");
const router = express.Router();
const messageController = require("../controllers/messageController");
const authMiddleware = require("../middleware/authMiddleware");

// Create an inquiry
router.post(
  "/create",
  authMiddleware(["CUSTOMER", "RETAILER"]),
  messageController.createInquiry
);

// Get all inquiries for a retailer
router.get(
  "/retailer",
  authMiddleware(["CUSTOMER", "RETAILER"]),
  messageController.getRetailerInquiries
);

// Delete an inquiry
router.delete(
  "/:inquiryId",
  authMiddleware(["CUSTOMER", "RETAILER"]),
  messageController.deleteInquiry
);

module.exports = router;
