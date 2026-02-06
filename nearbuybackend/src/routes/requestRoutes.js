const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  createRequest,
  getRequestsForCustomer,
  getRequestsForRetailer,
  acceptRequest,
  rejectRequest,
  deleteRequest,
  deleteRetailerRequest,
  updateRequest,
} = require("../controllers/requestController");

const router = express.Router();

router.post("/", authMiddleware(["CUSTOMER"]), createRequest);
router.get("/customer", authMiddleware(["CUSTOMER"]), getRequestsForCustomer);
router.get("/retailer", authMiddleware(["RETAILER"]), getRequestsForRetailer);

// Updated routes to use requestId instead of retailerRequestId
router.post("/:id/accept", authMiddleware(["RETAILER"]), acceptRequest);
router.post("/:id/reject", authMiddleware(["RETAILER"]), rejectRequest);

router.delete("/:id", authMiddleware(["CUSTOMER"]), deleteRequest);
router.delete(
  "/:id/retailer",
  authMiddleware(["RETAILER"]),
  deleteRetailerRequest
);
router.put('/:id', authMiddleware(['CUSTOMER']), updateRequest);

module.exports = router;
